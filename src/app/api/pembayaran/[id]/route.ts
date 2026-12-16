import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { pembayaranUpdateSchema } from "@/lib/validations";
import { parsePositiveInt } from "@/lib/utils";

export async function PUT(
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
    const parsed = pembayaranUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.pembayaran.update({
      where: { id: pembayaranId },
      data: parsed.data,
    });

    return NextResponse.json({ pembayaran: updated });
  } catch (error) {
    console.error("Update pembayaran error:", error);
    return NextResponse.json({ message: "Gagal mengupdate tagihan." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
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

    await prisma.$transaction(async (tx) => {
      await tx.cashflow.deleteMany({ where: { pembayaranId } });
      await tx.pembayaran.delete({ where: { id: pembayaranId } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete pembayaran error:", error);
    return NextResponse.json({ message: "Gagal menghapus tagihan." }, { status: 500 });
  }
}
