import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { presensiSantriSchema } from "@/lib/validations";
import { formatJakartaDate, formatJakartaTime } from "@/lib/utils";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !["admin", "ustadz"].includes(user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = presensiSantriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "NIS wajib diisi" },
        { status: 400 }
      );
    }

    const nis = parsed.data.nis.toUpperCase();
    const santri = await prisma.santri.findUnique({ where: { nis } });
    if (!santri) {
      return NextResponse.json({ message: `Santri ${nis} tidak ditemukan.` }, { status: 404 });
    }

    const now = new Date();
    const tanggal = formatJakartaDate(now);
    const jam = formatJakartaTime(now);

    const result = await prisma.$transaction(async (tx) => {
      const [sedangIzin, sudah] = await Promise.all([
        tx.izinSantri.findFirst({
          where: {
            nis,
            tanggal: { lte: tanggal },
            OR: [
              { tanggalSelesai: { gte: tanggal } },
              { tanggalSelesai: null, tanggal: { gte: tanggal } },
            ],
          },
          select: { id: true },
        }),
        tx.presensiSantri.findFirst({
          where: { nis, tanggal },
          select: { id: true },
        }),
      ]);

      if (sedangIzin) {
        return { error: "Santri sedang izin. Batalkan izin dulu untuk presensi." };
      }
      if (sudah) {
        return { error: "Santri sudah presensi hari ini." };
      }

      const created = await tx.presensiSantri.create({
        data: { nis, tanggal, jam },
      });
      return { created };
    });

    if ("error" in result) {
      return NextResponse.json({ message: result.error }, { status: 400 });
    }

    return NextResponse.json({ presensi: result.created, santri }, { status: 201 });
  } catch (error) {
    console.error("Create presensi santri error:", error);
    return NextResponse.json({ message: "Gagal menyimpan presensi." }, { status: 500 });
  }
}
