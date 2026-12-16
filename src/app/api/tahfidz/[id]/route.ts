import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { tahfidzUpdateSchema } from "@/lib/validations";
import { NIS_PENYIMAK } from "@/lib/tahfidz";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  const canInput =
    user &&
    (user.role === "admin" ||
      user.role === "ustadz" ||
      (user.role === "santri" &&
        user.santri?.nis &&
        NIS_PENYIMAK.includes(user.santri.nis)));

  if (!canInput) {
    return NextResponse.json(
      { message: "Akses terbatas untuk admin, ustadz, dan santri penyimak." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const tahfidzId = Number(id);
    if (!Number.isInteger(tahfidzId) || tahfidzId <= 0) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = tahfidzUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.tahfidz.findUnique({ where: { id: tahfidzId } });
    if (!existing) {
      return NextResponse.json(
        { message: "Data setoran tidak ditemukan" },
        { status: 404 }
      );
    }

    const updated = await prisma.tahfidz.update({
      where: { id: tahfidzId },
      data: parsed.data,
    });

    return NextResponse.json({ tahfidz: updated });
  } catch (error) {
    console.error("Update tahfidz error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui setoran." },
      { status: 500 }
    );
  }
}
