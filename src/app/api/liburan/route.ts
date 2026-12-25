import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { liburanSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin" && user.role !== "santri") {
    return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = liburanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const nis = user.role === "santri" ? user.santri?.nis : parsed.data.nis;
    if (!nis) {
      return NextResponse.json(
        { message: "Santri wajib dipilih." },
        { status: 400 }
      );
    }

    const santri = await prisma.santri.findUnique({
      where: { nis },
      select: { nis: true },
    });
    if (!santri) {
      return NextResponse.json(
        { message: "Data santri tidak ditemukan." },
        { status: 404 }
      );
    }

    const tanggalKembali = parsed.data.tanggalKembali || null;
    if (tanggalKembali && tanggalKembali < parsed.data.tanggalPulang) {
      return NextResponse.json(
        { message: "Tanggal kembali tidak boleh lebih awal dari tanggal pulang." },
        { status: 400 }
      );
    }

    const created = await prisma.liburan.create({
      data: {
        nis,
        namaLiburan: parsed.data.namaLiburan,
        tanggalPulang: parsed.data.tanggalPulang,
        tanggalKembali,
        penjemput: parsed.data.penjemput || null,
        keterangan: parsed.data.keterangan || null,
      },
    });

    return NextResponse.json({ liburan: created }, { status: 201 });
  } catch (error) {
    console.error("Create liburan error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan data liburan." },
      { status: 500 }
    );
  }
}
