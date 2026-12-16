import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const izin = await prisma.izinSantri.findUnique({ where: { id: Number(id) } });
  if (!izin) {
    return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });
  }

  if (user.role === "santri" && izin.nis !== user.santri?.nis) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await prisma.izinSantri.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
