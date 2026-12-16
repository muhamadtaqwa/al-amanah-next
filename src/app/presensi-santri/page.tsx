import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import PresensiSantriClient from "@/components/presensi/PresensiSantriClient";
import { formatJakartaDate } from "@/lib/utils";

export default async function PresensiSantriPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; tanggal?: string; bulan?: string; tahun?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!["admin", "ustadz"].includes(user.role)) redirect("/");

  const params = await searchParams;
  const now = new Date();
  const mode = params.mode || "harian";
  const tanggal = params.tanggal || formatJakartaDate(now);
  const bulan = Number(params.bulan || now.getMonth() + 1);
  const tahun = Number(params.tahun || now.getFullYear());

  const semuaSantri = await prisma.santri.findMany({
    where: { status: "aktif" },
    select: { nis: true, namaLengkap: true },
    orderBy: { nis: "asc" },
  });

  const santriByNis = new Map(semuaSantri.map((s) => [s.nis, s.namaLengkap]));

  let hadir: { nis: string; nama: string; jam: string }[] = [];
  let izin: { nis: string; nama: string; keterangan: string }[] = [];
  let tidakHadir: { nis: string; nama: string }[] = [];
  let rekap: { nis: string; nama: string; totalHadir: number; totalIzin: number; totalTidak: number }[] = [];

  if (mode === "harian") {
    const [presensiRows, izinRows] = await Promise.all([
      prisma.presensiSantri.findMany({
        where: { tanggal },
        orderBy: { jam: "asc" },
      }),
      prisma.izinSantri.findMany({
        where: {
          tanggal: { lte: tanggal },
          OR: [
            { tanggalSelesai: { gte: tanggal } },
            { tanggalSelesai: null, tanggal: { gte: tanggal } },
          ],
        },
      }),
    ]);

    hadir = presensiRows.map((p) => ({
      nis: p.nis,
      nama: santriByNis.get(p.nis) || "-",
      jam: p.jam,
    }));
    const hadirSet = new Set(hadir.map((h) => h.nis));

    izin = izinRows
      .filter((i) => (i.tanggalSelesai || i.tanggal) >= tanggal)
      .map((i) => ({
        nis: i.nis,
        nama: santriByNis.get(i.nis) || "-",
        keterangan: i.keterangan,
      }));
    const izinSet = new Set(izin.map((i) => i.nis));

    tidakHadir = semuaSantri
      .filter((s) => !hadirSet.has(s.nis) && !izinSet.has(s.nis))
      .map((s) => ({ nis: s.nis, nama: s.namaLengkap }));
  } else {
    const startDate =
      mode === "mingguan"
        ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
        : new Date(tahun, bulan - 1, 1);
    const endDate =
      mode === "mingguan"
        ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 6)
        : new Date(tahun, bulan, 0);

    const startStr = formatJakartaDate(startDate);
    const endStr = formatJakartaDate(endDate);
    const totalDays = Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1;

    const [presensiRows, izinRows] = await Promise.all([
      prisma.presensiSantri.findMany({
        where: { tanggal: { gte: startStr, lte: endStr } },
      }),
      prisma.izinSantri.findMany({
        where: {
          tanggal: { lte: endStr },
          OR: [
            { tanggalSelesai: { gte: startStr } },
            { tanggalSelesai: null, tanggal: { gte: startStr } },
          ],
        },
      }),
    ]);

    const hadirCountMap = new Map<string, number>();
    for (const p of presensiRows) {
      hadirCountMap.set(p.nis, (hadirCountMap.get(p.nis) || 0) + 1);
    }

    const izinCountMap = new Map<string, number>();
    for (const iz of izinRows) {
      const izEndStr = iz.tanggalSelesai || iz.tanggal;
      if (izEndStr < startStr) continue;
      const ovStart = iz.tanggal > startStr ? iz.tanggal : startStr;
      const ovEnd = izEndStr < endStr ? izEndStr : endStr;
      if (ovStart <= ovEnd) {
        const diff =
          Math.round(
            (new Date(`${ovEnd}T00:00:00`).getTime() -
              new Date(`${ovStart}T00:00:00`).getTime()) /
              86400000
          ) + 1;
        izinCountMap.set(iz.nis, (izinCountMap.get(iz.nis) || 0) + diff);
      }
    }

    rekap = semuaSantri.map((s) => {
      const h = hadirCountMap.get(s.nis) || 0;
      const i = izinCountMap.get(s.nis) || 0;
      const t = Math.max(0, totalDays - h - i);
      return {
        nis: s.nis,
        nama: s.namaLengkap,
        totalHadir: h,
        totalIzin: i,
        totalTidak: t,
      };
    });
  }

  return (
    <AppShell user={user}>
      <PresensiSantriClient
        mode={mode}
        tanggal={tanggal}
        bulan={bulan}
        tahun={tahun}
        hadir={hadir}
        izin={izin}
        tidakHadir={tidakHadir}
        rekap={rekap}
      />
    </AppShell>
  );
}
