import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { cicilanSchema } from "@/lib/validations";
import { catatCashflowOtomatis } from "@/lib/cashflow";
import { parsePositiveInt } from "@/lib/utils";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const pembayaranId = parsePositiveInt(id);
    if (!pembayaranId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = cicilanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Nominal tidak valid" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const p = await tx.pembayaran.findUnique({
        where: { id: pembayaranId },
        include: {
          santri: { select: { namaLengkap: true } },
          details: { select: { nominal: true } },
        },
      });

      if (!p) throw new Error("NOT_FOUND");

      const alreadyPaid = p.details.reduce((acc, d) => acc + d.nominal, 0);
      const sisaBefore = Math.max(0, p.nominal - alreadyPaid);
      if (p.statusVerifikasi === "lunas" || sisaBefore <= 0) {
        throw new Error("ALREADY_PAID");
      }
      if (parsed.data.nominal > sisaBefore) {
        throw new Error("EXCEEDS");
      }

      await tx.pembayaranDetail.create({
        data: {
          pembayaranId: p.id,
          nominal: parsed.data.nominal,
          tglBayar: new Date(),
          nip: user.username,
        },
      });

      const newPaid = alreadyPaid + parsed.data.nominal;
      const isLunas = p.nominal - newPaid <= 0;

      if (isLunas) {
        await tx.pembayaran.update({
          where: { id: p.id },
          data: { statusVerifikasi: "lunas", tglBayar: new Date() },
        });
        await catatCashflowOtomatis(tx, p, p.santri?.namaLengkap);
      }

      return { isLunas };
    });

    return NextResponse.json({ success: true, isLunas: result.isLunas });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ message: "Tagihan tidak ditemukan" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "ALREADY_PAID") {
      return NextResponse.json({ message: "Tagihan sudah lunas." }, { status: 400 });
    }
    if (error instanceof Error && error.message === "EXCEEDS") {
      return NextResponse.json(
        { message: "Nominal melebihi sisa tagihan." },
        { status: 400 }
      );
    }
    console.error("Cicilan error:", error);
    return NextResponse.json({ message: "Gagal memproses pembayaran." }, { status: 500 });
  }
}
