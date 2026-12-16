import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { NAMA_SURAT, NIS_PENYIMAK } from "@/lib/tahfidz";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ nis: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { nis } = await params;
  const isSantriBiasa =
    user.role === "santri" &&
    !!user.santri?.nis &&
    !NIS_PENYIMAK.includes(user.santri.nis);

  if (isSantriBiasa && user.santri?.nis !== nis) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const [santri, rows] = await Promise.all([
    prisma.santri.findUnique({
      where: { nis },
      select: { nis: true, namaLengkap: true },
    }),
    prisma.tahfidz.findMany({
      where: { nis },
      orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    }),
  ]);

  if (!santri) {
    return NextResponse.json({ message: "Santri tidak ditemukan" }, { status: 404 });
  }

  const penyimakNisList = Array.from(new Set(rows.map((r) => r.penyimak).filter(Boolean)));
  const penyimakRows = penyimakNisList.length
    ? await prisma.santri.findMany({
        where: { nis: { in: penyimakNisList } },
        select: { nis: true, namaLengkap: true },
      })
    : [];
  const penyimakMap = new Map(penyimakRows.map((p) => [p.nis, p.namaLengkap]));

  const riwayat = rows.map((r) => ({
    id: r.id,
    juz: r.juz,
    suratId: r.surat,
    surat: NAMA_SURAT[r.surat] || `Surat ${r.surat}`,
    sampaiAyat: r.sampaiAyat,
    tanggal: r.tanggal,
    keterangan: r.keterangan,
    penyimakNis: r.penyimak,
    penyimak: penyimakMap.get(r.penyimak) || r.penyimak,
  }));

  return NextResponse.json({ santri, riwayat });
}
