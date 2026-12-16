import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { timelineSchema } from "@/lib/validations";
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
    const timelineId = parsePositiveInt(id);
    if (!timelineId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = timelineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.timeline.update({
      where: { id: timelineId },
      data: parsed.data,
    });
    return NextResponse.json({ timeline: updated });
  } catch (error) {
    console.error("Update timeline error:", error);
    return NextResponse.json({ message: "Gagal memperbarui agenda." }, { status: 500 });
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
    const timelineId = parsePositiveInt(id);
    if (!timelineId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    await prisma.timeline.delete({ where: { id: timelineId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete timeline error:", error);
    return NextResponse.json({ message: "Gagal menghapus agenda." }, { status: 500 });
  }
}
