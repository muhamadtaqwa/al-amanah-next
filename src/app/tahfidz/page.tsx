import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NAMA_SURAT, NIS_PENYIMAK } from "@/lib/tahfidz";
import AppShell from "@/components/layout/AppShell";
import TahfidzClient from "@/components/tahfidz/TahfidzClient";

export default async function TahfidzPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string; tahun?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const now = new Date();
  const bulan = Number(params.bulan || now.getMonth() + 1);
  const tahun = Number(params.tahun || now.getFullYear());
  const monthPrefix = `${tahun}-${String(bulan).padStart(2, "0")}`;

  const nisSantri = user.santri?.nis || null;
  const isSantriBiasa =
    user.role === "santri" && !!nisSantri && !NIS_PENYIMAK.includes(nisSantri);

  const santris = await prisma.santri.findMany({
    where: { status: "aktif" },
    select: { nis: true, namaLengkap: true },
    orderBy: { nis: "asc" },
  });

  const santriByNis = new Map(santris.map((s) => [s.nis, s.namaLengkap]));
  const penyimak = santris.filter((s) => NIS_PENYIMAK.includes(s.nis));
  const targetSantris = isSantriBiasa
    ? santris.filter((s) => s.nis === nisSantri)
    : santris;
  const targetNis = targetSantris.map((s) => s.nis);

  const [latestGroups, monthlyRows] = await Promise.all([
    prisma.tahfidz.groupBy({
      by: ["nis"],
      where: { nis: { in: targetNis } },
      _max: { id: true },
    }),
    prisma.tahfidz.findMany({
      where: {
        nis: { in: targetNis },
        tanggal: { startsWith: monthPrefix },
      },
      select: { nis: true, tanggal: true },
    }),
  ]);

  const latestIds = latestGroups
    .map((g) => g._max.id)
    .filter((id): id is number => typeof id === "number");

  const allLatestRows = latestIds.length
    ? await prisma.tahfidz.findMany({ where: { id: { in: latestIds } } })
    : [];

  const latestByNis = new Map<string, (typeof allLatestRows)[number]>();
  for (const row of allLatestRows) {
    latestByNis.set(row.nis, row);
  }

  const datesByNis = new Map<string, string[]>();
  for (const row of monthlyRows) {
    const arr = datesByNis.get(row.nis) || [];
    arr.push(row.tanggal);
    datesByNis.set(row.nis, arr);
  }

  const rekap = targetSantris.map((s) => {
    const setoran = latestByNis.get(s.nis);
    const juzTerakhir = setoran ? setoran.juz : 0;
    return {
      nis: s.nis,
      nama: s.namaLengkap,
      juzTerakhir,
      progress: Math.round((juzTerakhir / 30) * 1000) / 10,
      setoranTerakhir: setoran
        ? {
            id: setoran.id,
            juz: setoran.juz,
            suratId: setoran.surat,
            surat: NAMA_SURAT[setoran.surat] || `Surat ${setoran.surat}`,
            sampaiAyat: setoran.sampaiAyat,
            tanggal: setoran.tanggal,
            penyimakNis: setoran.penyimak,
            penyimak: santriByNis.get(setoran.penyimak) || setoran.penyimak,
            keterangan: setoran.keterangan,
          }
        : null,
    };
  });

  const rekapBulanan = targetSantris.map((s) => {
    const tanggalSetoran = datesByNis.get(s.nis) || [];
    return {
      nis: s.nis,
      nama: s.namaLengkap,
      totalSetoran: tanggalSetoran.length,
      tanggalSetoran,
    };
  });

  const canInput =
    user.role === "admin" ||
    user.role === "ustadz" ||
    (user.role === "santri" && !!nisSantri && NIS_PENYIMAK.includes(nisSantri));

  return (
    <AppShell user={user}>
      <TahfidzClient
        canInput={canInput}
        isSantriBiasa={isSantriBiasa}
        santris={targetSantris}
        penyimak={penyimak}
        rekap={rekap}
        rekapBulanan={rekapBulanan}
        bulan={bulan}
        tahun={tahun}
      />
    </AppShell>
  );
}
