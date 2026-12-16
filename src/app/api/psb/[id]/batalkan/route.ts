import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/utils";

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const psbId = parsePositiveInt(id);
    if (!psbId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      const psb = await tx.psb.findUnique({ where: { id: psbId } });
      if (!psb) throw new Error("NOT_FOUND");

      if (psb.status === "diterima") {
        const santri = await tx.santri.findFirst({ where: { nik: psb.nik } });
        if (santri) {
          await tx.santri.delete({ where: { id: santri.id } });
          if (santri.userId) {
            await tx.user.delete({ where: { id: santri.userId } });
          }
        }
      }

      await tx.psb.update({
        where: { id: psbId },
        data: { status: "menunggu", catatan: null },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PSB batalkan error:", error);
    return NextResponse.json({ message: "Gagal membatalkan verifikasi." }, { status: 500 });
  }
}
