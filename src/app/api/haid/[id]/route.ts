import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/utils";

function canAccessHaidRecord(
  user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>>,
  santriId: number
) {
  if (user.role === "admin") return true;
  return (
    user.role === "santri" &&
    !!user.santri?.nis?.startsWith("PI") &&
    user.santri.id === santriId
  );
}

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const recordId = parsePositiveInt(id);
    if (!recordId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const record = await prisma.haidRecord.findUnique({ where: { id: recordId } });
    if (!record) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    if (!canAccessHaidRecord(user, record.santriId)) {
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
  } catch (error) {
    console.error("Update haid error:", error);
    return NextResponse.json({ message: "Gagal memperbarui catatan haid." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const recordId = parsePositiveInt(id);
    if (!recordId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const record = await prisma.haidRecord.findUnique({ where: { id: recordId } });
    if (!record) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    if (!canAccessHaidRecord(user, record.santriId)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await prisma.haidRecord.delete({ where: { id: record.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete haid error:", error);
    return NextResponse.json({ message: "Gagal menghapus catatan haid." }, { status: 500 });
  }
}
