import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { haidStartSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const isAdmin = user.role === "admin";
  const isSantriPutri =
    user.role === "santri" &&
    !!user.santri?.nis &&
    user.santri.nis.startsWith("PI");

  if (!isAdmin && !isSantriPutri) {
    return NextResponse.json(
      { message: "Akses terbatas hanya untuk santri putri dan admin." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = haidStartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const santriId = isAdmin ? parsed.data.santriId : user.santri?.id;
    if (!santriId) {
      return NextResponse.json({ message: "Santri wajib dipilih" }, { status: 400 });
    }

    const active = await prisma.haidRecord.findFirst({
      where: { santriId, tglSelesai: null },
    });
    if (active) {
      return NextResponse.json(
        { message: "Masih ada catatan haid aktif yang belum selesai." },
        { status: 400 }
      );
    }

    const tglMulai = parsed.data.tglMulai ? new Date(parsed.data.tglMulai) : new Date();
    const created = await prisma.haidRecord.create({
      data: {
        santriId,
        tglMulai,
        status: "haid",
        warnaDarah: parsed.data.warnaDarah || null,
        catatan: parsed.data.catatan || null,
        createdBy: user.id,
      },
    });

    return NextResponse.json({ record: created }, { status: 201 });
  } catch (error) {
    console.error("Create haid error:", error);
    return NextResponse.json({ message: "Gagal mencatat haid." }, { status: 500 });
  }
}
