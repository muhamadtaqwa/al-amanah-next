import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { catatCashflowOtomatis } from "@/lib/cashflow";
import { parsePositiveInt } from "@/lib/utils";

const verifikasiSchema = z.object({
  statusVerifikasi: z.enum(["lunas", "ditolak"]),
  nominalDibayar: z.coerce.number().int().min(1).optional(),
});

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
    const parsed = verifikasiSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Input tidak valid" },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      const p = await tx.pembayaran.findUnique({
        where: { id: pembayaranId },
        include: {
          santri: { select: { namaLengkap: true } },
          details: { select: { nominal: true } },
        },
      });

      if (!p) throw new Error("NOT_FOUND");
      if (p.statusVerifikasi === "lunas") throw new Error("ALREADY_PAID");

      if (parsed.data.statusVerifikasi === "lunas") {
        const nominalDibayar = parsed.data.nominalDibayar ?? p.nominal;
        await tx.pembayaranDetail.create({
          data: {
            pembayaranId: p.id,
            nominal: nominalDibayar,
            tglBayar: new Date(),
            nip: user.username,
          },
        });

        const totalPaid = p.details.reduce((acc, d) => acc + d.nominal, 0) + nominalDibayar;
        if (p.nominal - totalPaid <= 0) {
          await tx.pembayaran.update({
            where: { id: p.id },
            data: { statusVerifikasi: "lunas", tglBayar: new Date() },
          });
          await catatCashflowOtomatis(tx, p, p.santri?.namaLengkap);
        } else {
          await tx.pembayaran.update({
            where: { id: p.id },
            data: { statusVerifikasi: "menunggu" },
          });
        }
      } else {
        await tx.pembayaran.update({
          where: { id: p.id },
          data: { statusVerifikasi: "ditolak" },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ message: "Tagihan tidak ditemukan" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "ALREADY_PAID") {
      return NextResponse.json({ message: "Tagihan sudah lunas." }, { status: 400 });
    }
    console.error("Verifikasi error:", error);
    return NextResponse.json({ message: "Gagal memverifikasi pembayaran." }, { status: 500 });
  }
}
