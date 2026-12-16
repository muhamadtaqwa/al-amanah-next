import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { izinSantriSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "santri" || !user.santri) {
    return NextResponse.json(
      { message: "Hanya santri yang bisa input izin." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = izinSantriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const nis = user.santri.nis;
    const tglMulai = parsed.data.tanggal;
    const tglSelesai = parsed.data.tanggalSelesai || tglMulai;

    if (tglSelesai < tglMulai) {
      return NextResponse.json(
        { message: "Tanggal selesai harus sama atau setelah tanggal mulai." },
        { status: 400 }
      );
    }

    const existing = await prisma.izinSantri.findMany({
      where: { nis, tanggal: { lte: tglSelesai } },
    });
    const overlap = existing.some((i) => (i.tanggalSelesai || i.tanggal) >= tglMulai);
    if (overlap) {
      return NextResponse.json(
        { message: "Sudah ada izin yang diajukan pada rentang tanggal tersebut." },
        { status: 400 }
      );
    }

    const created = await prisma.izinSantri.create({
      data: {
        nis,
        tanggal: tglMulai,
        tanggalSelesai: tglSelesai,
        keterangan: parsed.data.keterangan,
      },
    });

    return NextResponse.json({ izin: created }, { status: 201 });
  } catch (error) {
    console.error("Create izin error:", error);
    return NextResponse.json({ message: "Gagal mengajukan izin." }, { status: 500 });
  }
}
