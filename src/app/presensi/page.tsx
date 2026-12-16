import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import PresensiUstadzClient from "@/components/presensi/PresensiUstadzClient";
import { formatJakartaDate } from "@/lib/utils";

const HARI_MAP: Record<number, string> = {
  0: "Ahad",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export default async function PresensiUstadzPage({
  searchParams,
}: {
  searchParams: Promise<{ tanggal?: string; bulan?: string; tahun?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!["admin", "ustadz"].includes(user.role)) redirect("/");

  const params = await searchParams;
  const now = new Date();
  const tanggal = params.tanggal || formatJakartaDate(now);
  const bulan = Number(params.bulan || now.getMonth() + 1);
  const tahun = Number(params.tahun || now.getFullYear());

  const parsedDate = new Date(`${tanggal}T12:00:00`);
  const hari = HARI_MAP[parsedDate.getDay()] || "Ahad";
  const monthPrefix = `${tahun}-${String(bulan).padStart(2, "0")}`;

  const [jadwalList, presensiHari, presensiBulan] = await Promise.all([
    prisma.jadwalUstadz.findMany({
      where: { hari },
      include: { ustadz: { select: { namaLengkap: true } } },
    }),
    prisma.presensiUstadz.findMany({ where: { tanggal } }),
    prisma.presensiUstadz.findMany({
      where: { tanggal: { startsWith: monthPrefix } },
      include: { ustadz: { select: { namaLengkap: true } } },
    }),
  ]);

  const presensiByNiu = new Map(presensiHari.map((p) => [p.niu, p]));
  const jadwal = jadwalList.map((j) => {
    const p = presensiByNiu.get(j.niu);
    return {
      id: j.id,
      niu: j.niu,
      nama: j.ustadz?.namaLengkap || "-",
      sesi: j.sesi,
      kitab: j.kitab,
      honorDefault: j.honorDefault,
      sudahAbsen: !!p,
      status: p?.status || null,
      honor: p?.honor ?? j.honorDefault,
      presensiId: p?.id || null,
    };
  });

  const rekapMap = new Map<
    string,
    { niu: string; nama: string; totalPertemuan: number; totalHadir: number; totalTidak: number; totalHonor: number }
  >();
  for (const p of presensiBulan) {
    const cur = rekapMap.get(p.niu) || {
      niu: p.niu,
      nama: p.ustadz?.namaLengkap || p.niu,
      totalPertemuan: 0,
      totalHadir: 0,
      totalTidak: 0,
      totalHonor: 0,
    };
    cur.totalPertemuan += 1;
    if (p.status === "hadir") cur.totalHadir += 1;
    else cur.totalTidak += 1;
    cur.totalHonor += p.honor;
    rekapMap.set(p.niu, cur);
  }

  return (
    <AppShell user={user}>
      <PresensiUstadzClient
        isAdmin={user.role === "admin"}
        jadwal={jadwal}
        hari={hari}
        tanggal={tanggal}
        bulan={bulan}
        tahun={tahun}
        rekap={Array.from(rekapMap.values())}
      />
    </AppShell>
  );
}
