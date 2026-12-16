import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/utils";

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
    const izinId = parsePositiveInt(id);
    if (!izinId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const izin = await prisma.izinSantri.findUnique({ where: { id: izinId } });
    if (!izin) {
      return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });
    }

    const isOwner = user.role === "santri" && izin.nis === user.santri?.nis;
    if (user.role !== "admin" && !isOwner) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await prisma.izinSantri.delete({ where: { id: izinId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete izin error:", error);
    return NextResponse.json({ message: "Gagal menghapus izin." }, { status: 500 });
  }
}
