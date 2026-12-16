import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import RekapClient from "@/components/rekap/RekapClient";

interface RekapJenisRow {
  jenis: string;
  totalTagihan: bigint | number;
  totalLunas: bigint | number;
  totalBelum: bigint | number;
  totalNominal: bigint | number;
  nominalLunas: bigint | number;
  nominalBelum: bigint | number;
}

interface RekapSantriRow {
  nis: string;
  nama: string;
  totalTagihan: bigint | number;
  totalLunas: bigint | number;
  totalNominal: bigint | number;
  nominalLunas: bigint | number;
  nominalBelum: bigint | number;
}

export default async function RekapPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const [jenisRows, santriRows] = await Promise.all([
    prisma.$queryRaw<RekapJenisRow[]>`
      SELECT
        p.jenis AS jenis,
        COUNT(*) AS totalTagihan,
        SUM(CASE WHEN p.status_verifikasi = 'lunas' THEN 1 ELSE 0 END) AS totalLunas,
        SUM(CASE WHEN p.status_verifikasi <> 'lunas' THEN 1 ELSE 0 END) AS totalBelum,
        COALESCE(SUM(p.nominal), 0) AS totalNominal,
        COALESCE(SUM(COALESCE(d.dibayar, 0)), 0) AS nominalLunas,
        COALESCE(SUM(GREATEST(0, p.nominal - COALESCE(d.dibayar, 0))), 0) AS nominalBelum
      FROM pembayaran p
      LEFT JOIN (
        SELECT pembayaran_id, SUM(nominal) AS dibayar
        FROM pembayaran_detail
        GROUP BY pembayaran_id
      ) d ON d.pembayaran_id = p.id
      GROUP BY p.jenis
    `,
    prisma.$queryRaw<RekapSantriRow[]>`
      SELECT
        p.nis AS nis,
        COALESCE(s.nama_lengkap, p.nis) AS nama,
        COUNT(*) AS totalTagihan,
        SUM(CASE WHEN p.status_verifikasi = 'lunas' THEN 1 ELSE 0 END) AS totalLunas,
        COALESCE(SUM(p.nominal), 0) AS totalNominal,
        COALESCE(SUM(COALESCE(d.dibayar, 0)), 0) AS nominalLunas,
        COALESCE(SUM(GREATEST(0, p.nominal - COALESCE(d.dibayar, 0))), 0) AS nominalBelum
      FROM pembayaran p
      LEFT JOIN santris s ON s.nis = p.nis
      LEFT JOIN (
        SELECT pembayaran_id, SUM(nominal) AS dibayar
        FROM pembayaran_detail
        GROUP BY pembayaran_id
      ) d ON d.pembayaran_id = p.id
      GROUP BY p.nis, s.nama_lengkap
    `,
  ]);

  const rekapJenis = jenisRows.map((r) => ({
    jenis: r.jenis,
    totalTagihan: Number(r.totalTagihan),
    totalLunas: Number(r.totalLunas),
    totalBelum: Number(r.totalBelum),
    totalNominal: Number(r.totalNominal),
    nominalLunas: Number(r.nominalLunas),
    nominalBelum: Number(r.nominalBelum),
  }));

  const rekapSantri = santriRows
    .map((r) => ({
      nis: r.nis,
      nama: r.nama,
      totalTagihan: Number(r.totalTagihan),
      totalLunas: Number(r.totalLunas),
      totalNominal: Number(r.totalNominal),
      nominalLunas: Number(r.nominalLunas),
      nominalBelum: Number(r.nominalBelum),
    }))
    .sort((a, b) => a.nis.localeCompare(b.nis, undefined, { numeric: true }));

  return (
    <AppShell user={user}>
      <RekapClient rekapJenis={rekapJenis} rekapSantri={rekapSantri} />
    </AppShell>
  );
}
