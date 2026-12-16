import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const ustadzs = await prisma.ustadz.findMany({
    select: {
      niu: true,
      nipNuptk: true,
      nik: true,
      namaLengkap: true,
      tempatLahir: true,
      tanggalLahir: true,
      jenisKelamin: true,
      alamat: true,
      pendidikanTerakhir: true,
      status: true,
      statusKepegawaian: true,
      tanggalMulaiTugas: true,
      nomorHp: true,
    },
    orderBy: { niu: "asc" },
  });

  const rows = [
    [
      "NIU",
      "NIP/NUPTK",
      "NIK",
      "Nama Lengkap",
      "Tempat Lahir",
      "Tanggal Lahir",
      "Jenis Kelamin",
      "Alamat",
      "Pendidikan Terakhir",
      "Status",
      "Status Kepegawaian",
      "Tanggal Mulai Tugas",
      "Nomor HP",
    ],
    ...ustadzs.map((u) => [
      u.niu,
      u.nipNuptk ?? "",
      u.nik ?? "",
      u.namaLengkap,
      u.tempatLahir ?? "",
      u.tanggalLahir ?? "",
      u.jenisKelamin ?? "",
      u.alamat ?? "",
      u.pendidikanTerakhir ?? "",
      u.status,
      u.statusKepegawaian ?? "",
      u.tanggalMulaiTugas ?? "",
      u.nomorHp ?? "",
    ]),
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Data Ustadz");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="data-ustadz.xlsx"',
    },
  });
}
