import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { psbVerifikasiSchema } from "@/lib/validations";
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
    const psbId = parsePositiveInt(id);
    if (!psbId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = psbVerifikasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      const psb = await tx.psb.update({
        where: { id: psbId },
        data: {
          status: parsed.data.status,
          catatan: parsed.data.status === "ditolak" ? parsed.data.catatan || null : null,
        },
      });

      if (parsed.data.status === "diterima") {
        const existingSantri = await tx.santri.findFirst({ where: { nik: psb.nik } });
        if (!existingSantri) {
          const prefix = psb.jenisKelamin === "laki-laki" ? "PA" : "PI";
          const allPrefix = await tx.santri.findMany({
            where: { nis: { startsWith: prefix } },
            select: { nis: true },
          });
          const maxNum = allPrefix.reduce((max, item) => {
            const n = parseInt(item.nis.slice(2), 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 0);
          const nis = `${prefix}${String(maxNum + 1).padStart(2, "0")}`;

          const account = await tx.user.create({
            data: {
              username: nis,
              password: await bcrypt.hash("santri123", 10),
              role: "santri",
            },
          });

          await tx.santri.create({
            data: {
              userId: account.id,
              nis,
              nisn: psb.nisn,
              nik: psb.nik,
              namaLengkap: psb.namaLengkap,
              tempatLahir: psb.tempatLahir,
              tanggalLahir: psb.tanggalLahir,
              jenisKelamin: psb.jenisKelamin,
              alamat: psb.alamat,
              programStudi: psb.programStudi,
              angkatan: psb.angkatan,
              nomorHp: psb.nomorHp,
              status: "aktif",
              namaAyah: psb.namaAyah,
              namaIbu: psb.namaIbu,
              noHpOrangTua: psb.noHpOrangTua,
              poinKedisiplinan: 100,
            },
          });
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PSB verifikasi error:", error);
    return NextResponse.json({ message: "Gagal memverifikasi PSB." }, { status: 500 });
  }
}
