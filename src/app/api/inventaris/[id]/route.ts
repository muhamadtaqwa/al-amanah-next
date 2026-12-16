import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { inventarisSchema } from "@/lib/validations";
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
    const itemId = parsePositiveInt(id);
    if (!itemId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = inventarisSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.inventaris.update({
      where: { id: itemId },
      data: parsed.data,
    });
    return NextResponse.json({ inventaris: updated });
  } catch (error) {
    console.error("Update inventaris error:", error);
    return NextResponse.json({ message: "Gagal memperbarui inventaris." }, { status: 500 });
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
    const itemId = parsePositiveInt(id);
    if (!itemId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.inventaris.delete({ where: { id: itemId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete inventaris error:", error);
    return NextResponse.json({ message: "Gagal menghapus inventaris." }, { status: 500 });
  }
}
