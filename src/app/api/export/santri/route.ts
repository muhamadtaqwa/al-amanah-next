import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const santris = await prisma.santri.findMany({
    select: {
      nis: true,
      nisn: true,
      nik: true,
      namaLengkap: true,
      tempatLahir: true,
      tanggalLahir: true,
      jenisKelamin: true,
      alamat: true,
      desa: true,
      kecamatan: true,
      kabupaten: true,
      provinsi: true,
      programStudi: true,
      angkatan: true,
      tahunMasuk: true,
      kamar: true,
      nomorHp: true,
      status: true,
      namaAyah: true,
      nikAyah: true,
      pekerjaanAyah: true,
      namaIbu: true,
      nikIbu: true,
      pekerjaanIbu: true,
      noHpOrangTua: true,
    },
    orderBy: { nis: "asc" },
  });

  const rows = [
    [
      "NIS",
      "NISN",
      "NIK",
      "Nama Lengkap",
      "Tempat Lahir",
      "Tanggal Lahir",
      "Jenis Kelamin",
      "Alamat",
      "Desa",
      "Kecamatan",
      "Kabupaten",
      "Provinsi",
      "Program Studi",
      "Angkatan",
      "Tahun Masuk",
      "Kamar",
      "Nomor HP",
      "Status",
      "Nama Ayah",
      "NIK Ayah",
      "Pekerjaan Ayah",
      "Nama Ibu",
      "NIK Ibu",
      "Pekerjaan Ibu",
      "No HP Orang Tua",
    ],
    ...santris.map((s) => [
      s.nis,
      s.nisn ?? "",
      s.nik ?? "",
      s.namaLengkap,
      s.tempatLahir ?? "",
      s.tanggalLahir ?? "",
      s.jenisKelamin,
      s.alamat ?? "",
      s.desa ?? "",
      s.kecamatan ?? "",
      s.kabupaten ?? "",
      s.provinsi ?? "",
      s.programStudi ?? "",
      s.angkatan ?? "",
      s.tahunMasuk ?? "",
      s.kamar ?? "",
      s.nomorHp ?? "",
      s.status,
      s.namaAyah ?? "",
      s.nikAyah ?? "",
      s.pekerjaanAyah ?? "",
      s.namaIbu ?? "",
      s.nikIbu ?? "",
      s.pekerjaanIbu ?? "",
      s.noHpOrangTua ?? "",
    ]),
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Data Santri");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="data-santri.xlsx"',
    },
  });
}
