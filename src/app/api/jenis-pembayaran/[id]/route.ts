import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/utils";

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
    const jenisId = parsePositiveInt(id);
    if (!jenisId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.jenisPembayaran.delete({ where: { id: jenisId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete jenis pembayaran error:", error);
    return NextResponse.json({ message: "Gagal menghapus jenis pembayaran." }, { status: 500 });
  }
}
