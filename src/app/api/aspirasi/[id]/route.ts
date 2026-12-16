import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { aspirasiTanggapanSchema } from "@/lib/validations";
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
    const aspirasiId = parsePositiveInt(id);
    if (!aspirasiId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = aspirasiTanggapanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.aspirasi.update({
      where: { id: aspirasiId },
      data: {
        status: parsed.data.status,
        tanggapan: parsed.data.tanggapan,
        tglTanggapan: new Date(),
      },
    });

    return NextResponse.json({ aspirasi: updated });
  } catch (error) {
    console.error("Update aspirasi error:", error);
    return NextResponse.json({ message: "Gagal memperbarui aspirasi." }, { status: 500 });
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
    const aspirasiId = parsePositiveInt(id);
    if (!aspirasiId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.aspirasi.delete({ where: { id: aspirasiId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete aspirasi error:", error);
    return NextResponse.json({ message: "Gagal menghapus aspirasi." }, { status: 500 });
  }
}
