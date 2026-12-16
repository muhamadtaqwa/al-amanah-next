import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { santriSchema } from "@/lib/validations";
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
    const santriId = parsePositiveInt(id);
    if (!santriId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = santriSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const { password, ...santriData } = parsed.data;
    const existing = await prisma.santri.findUnique({ where: { id: santriId } });
    if (!existing) {
      return NextResponse.json({ message: "Santri tidak ditemukan" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (password && existing.userId) {
        await tx.user.update({
          where: { id: existing.userId },
          data: { password: await bcrypt.hash(password, 10) },
        });
      }
      return tx.santri.update({
        where: { id: santriId },
        data: santriData,
      });
    });

    return NextResponse.json({ santri: updated });
  } catch (error) {
    console.error("Update santri error:", error);
    return NextResponse.json({ message: "Gagal mengupdate santri." }, { status: 500 });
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
    const santriId = parsePositiveInt(id);
    if (!santriId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }
    const existing = await prisma.santri.findUnique({ where: { id: santriId } });
    if (!existing) {
      return NextResponse.json({ message: "Santri tidak ditemukan" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.santri.delete({ where: { id: santriId } });
      if (existing.userId) {
        await tx.user.delete({ where: { id: existing.userId } });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete santri error:", error);
    return NextResponse.json({ message: "Gagal menghapus santri." }, { status: 500 });
  }
}
