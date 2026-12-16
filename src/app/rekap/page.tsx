import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import RekapClient from "@/components/rekap/RekapClient";

export default async function RekapPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const pembayaranList = await prisma.pembayaran.findMany({
    include: {
      santri: { select: { nis: true, namaLengkap: true } },
      details: { select: { nominal: true } },
    },
  });

  const byJenis = new Map<
    string,
    {
      jenis: string;
      totalTagihan: number;
      totalLunas: number;
      totalBelum: number;
      totalNominal: number;
      nominalLunas: number;
      nominalBelum: number;
    }
  >();

  const bySantri = new Map<
    string,
    {
      nis: string;
      nama: string;
      totalTagihan: number;
      totalLunas: number;
      totalNominal: number;
      nominalLunas: number;
      nominalBelum: number;
    }
  >();

  for (const p of pembayaranList) {
    const dibayar = p.details.reduce((acc, d) => acc + d.nominal, 0);
    const isLunas = p.statusVerifikasi === "lunas";

    const jCur = byJenis.get(p.jenis) || {
      jenis: p.jenis,
      totalTagihan: 0,
      totalLunas: 0,
      totalBelum: 0,
      totalNominal: 0,
      nominalLunas: 0,
      nominalBelum: 0,
    };
    jCur.totalTagihan += 1;
    if (isLunas) jCur.totalLunas += 1;
    else jCur.totalBelum += 1;
    jCur.totalNominal += p.nominal;
    jCur.nominalLunas += dibayar;
    jCur.nominalBelum += Math.max(0, p.nominal - dibayar);
    byJenis.set(p.jenis, jCur);

    const sCur = bySantri.get(p.nis) || {
      nis: p.nis,
      nama: p.santri?.namaLengkap || p.nis,
      totalTagihan: 0,
      totalLunas: 0,
      totalNominal: 0,
      nominalLunas: 0,
      nominalBelum: 0,
    };
    sCur.totalTagihan += 1;
    if (isLunas) sCur.totalLunas += 1;
    sCur.totalNominal += p.nominal;
    sCur.nominalLunas += dibayar;
    sCur.nominalBelum += Math.max(0, p.nominal - dibayar);
    bySantri.set(p.nis, sCur);
  }

  const rekapJenis = Array.from(byJenis.values());
  const rekapSantri = Array.from(bySantri.values()).sort((a, b) =>
    a.nis.localeCompare(b.nis, undefined, { numeric: true })
  );

  return (
    <AppShell user={user}>
      <RekapClient rekapJenis={rekapJenis} rekapSantri={rekapSantri} />
    </AppShell>
  );
}
