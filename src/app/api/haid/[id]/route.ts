import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const record = await prisma.haidRecord.findUnique({ where: { id: Number(id) } });
  if (!record) {
    return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
  }

  if (user.role === "santri" && record.santriId !== user.santri?.id) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const durasiHari =
    Math.round(((now.getTime() - record.tglMulai.getTime()) / 86400000) * 10) / 10;
  const status = durasiHari > 15 ? "istihadhah" : "suci";

  const updated = await prisma.haidRecord.update({
    where: { id: record.id },
    data: { tglSelesai: now, durasiHari, status },
  });

  return NextResponse.json({ record: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const record = await prisma.haidRecord.findUnique({ where: { id: Number(id) } });
  if (!record) {
    return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
  }

  if (user.role === "santri" && record.santriId !== user.santri?.id) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await prisma.haidRecord.delete({ where: { id: record.id } });
  return NextResponse.json({ success: true });
}
