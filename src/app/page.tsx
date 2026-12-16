import { redirect } from "next/navigation";
import { getSessionUser, getOnlineUserCount } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import DashboardClient from "@/components/dashboard/DashboardClient";
import { formatJakartaDate } from "@/lib/utils";

const HARI_NAMES = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const now = new Date();
  const todayJakartaStr = formatJakartaDate(now);
  const startOfDay = new Date(`${todayJakartaStr}T00:00:00+07:00`);

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const startWeekStr = formatJakartaDate(startOfWeek);
  const endWeekStr = formatJakartaDate(endOfWeek);

  const [
    totalSantri,
    santriPutra,
    santriPutri,
    totalUstadz,
    totalBelumBayar,
    totalSudahBayar,
    totalUser,
    kunjunganHariIni,
    totalKunjungan,
    recentLogins,
    presensiMingguan,
    izinMingguan,
    tahfidzMingguan,
  ] = await Promise.all([
    prisma.santri.count({ where: { status: "aktif" } }),
    prisma.santri.count({ where: { status: "aktif", jenisKelamin: "laki-laki" } }),
    prisma.santri.count({ where: { status: "aktif", jenisKelamin: "perempuan" } }),
    prisma.ustadz.count(),
    prisma.pembayaran.count({ where: { statusVerifikasi: { not: "lunas" } } }),
    prisma.pembayaran.count({ where: { statusVerifikasi: "lunas" } }),
    prisma.user.count(),
    prisma.login.count({ where: { createdAt: { gte: startOfDay } } }),
    prisma.login.count(),
    prisma.login.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          include: {
            santri: { select: { namaLengkap: true } },
            ustadz: { select: { namaLengkap: true } },
          },
        },
      },
    }),
    prisma.presensiSantri.findMany({
      where: { tanggal: { gte: startWeekStr, lte: endWeekStr } },
      select: { tanggal: true },
    }),
    prisma.izinSantri.findMany({
      where: {
        tanggal: { lte: endWeekStr },
        OR: [
          { tanggalSelesai: { gte: startWeekStr } },
          { tanggalSelesai: null, tanggal: { gte: startWeekStr } },
        ],
      },
      select: { tanggal: true, tanggalSelesai: true },
    }),
    prisma.tahfidz.findMany({
      where: { tanggal: { gte: startWeekStr, lte: endWeekStr } },
      select: { tanggal: true },
    }),
  ]);

  const grafikPresensi = [];
  const grafikTahfidz = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const tglStr = formatJakartaDate(d);
    const hari = HARI_NAMES[d.getDay()];

    const hadir = presensiMingguan.filter((p) => p.tanggal === tglStr).length;
    const izin = izinMingguan.filter(
      (iz) => iz.tanggal <= tglStr && (iz.tanggalSelesai || iz.tanggal) >= tglStr
    ).length;
    const tidak = Math.max(0, totalSantri - hadir - izin);

    grafikPresensi.push({ hari, hadir, izin, tidak });

    const setoran = tahfidzMingguan.filter((t) => t.tanggal === tglStr).length;
    grafikTahfidz.push({ hari, setoran });
  }

  const aktivitas = recentLogins.map((l) => {
    const nama =
      l.user.role === "admin"
        ? "Admin Pondok"
        : l.user.ustadz?.namaLengkap ||
          l.user.santri?.namaLengkap ||
          l.user.username;
    return {
      teks: `${nama} login`,
      waktu: l.createdAt.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  });

  return (
    <AppShell user={user}>
      <DashboardClient
        user={user}
        stats={{
          totalSantri,
          santriPutra,
          santriPutri,
          totalUstadz,
          totalBelumBayar,
          totalSudahBayar,
          totalUser,
          userAktif: getOnlineUserCount(),
          kunjunganHariIni,
          totalKunjungan,
        }}
        aktivitas={aktivitas}
        grafikPresensi={grafikPresensi}
        grafikTahfidz={grafikTahfidz}
      />
    </AppShell>
  );
}
