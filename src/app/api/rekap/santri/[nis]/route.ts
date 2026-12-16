import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ nis: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { nis } = await params;
  const santri = await prisma.santri.findUnique({
    where: { nis },
    select: { id: true, nis: true, namaLengkap: true, kamar: true },
  });

  if (!santri) {
    return NextResponse.json({ message: "Santri tidak ditemukan" }, { status: 404 });
  }

  const rows = await prisma.pembayaran.findMany({
    where: { nis },
    include: { details: { select: { nominal: true } } },
  });

  const byJenis = new Map<
    string,
    {
      jenis: string;
      totalNominal: number;
      nominalLunas: number;
      nominalBelum: number;
      totalBelum: number;
    }
  >();

  for (const row of rows) {
    const dibayar = row.details.reduce((acc, d) => acc + d.nominal, 0);
    const isLunas = row.statusVerifikasi === "lunas";

    const cur = byJenis.get(row.jenis) || {
      jenis: row.jenis,
      totalNominal: 0,
      nominalLunas: 0,
      nominalBelum: 0,
      totalBelum: 0,
    };

    cur.totalNominal += row.nominal;
    cur.nominalLunas += dibayar;
    cur.nominalBelum += Math.max(0, row.nominal - dibayar);
    if (!isLunas) cur.totalBelum += 1;

    byJenis.set(row.jenis, cur);
  }

  return NextResponse.json({
    santri,
    rekap: Array.from(byJenis.values()),
  });
}
