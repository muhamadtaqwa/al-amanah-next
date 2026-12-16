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
    const presensiId = parsePositiveInt(id);
    if (!presensiId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.presensiUstadz.delete({ where: { id: presensiId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete presensi ustadz error:", error);
    return NextResponse.json({ message: "Gagal menghapus presensi." }, { status: 500 });
  }
}
