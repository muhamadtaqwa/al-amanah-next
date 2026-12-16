import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import IzinClient from "@/components/izin/IzinClient";

export default async function IzinSantriPage({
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

  const startOfMonth = `${tahun}-${String(bulan).padStart(2, "0")}-01`;
  const lastDay = new Date(tahun, bulan, 0).getDate();
  const endOfMonth = `${tahun}-${String(bulan).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const rows = await prisma.izinSantri.findMany({
    where: {
      tanggal: { lte: endOfMonth },
      OR: [
        { tanggalSelesai: { gte: startOfMonth } },
        { tanggalSelesai: null, tanggal: { gte: startOfMonth } },
      ],
      ...(user.role === "santri" && user.santri ? { nis: user.santri.nis } : {}),
    },
    include: { santri: { select: { namaLengkap: true } } },
    orderBy: { tanggal: "desc" },
  });

  const izins = rows.map((i) => {
      const s = new Date(`${i.tanggal}T00:00:00`).getTime();
      const e = new Date(`${i.tanggalSelesai || i.tanggal}T00:00:00`).getTime();
      const totalHari = Math.round((e - s) / 86400000) + 1;
      return {
        id: i.id,
        nis: i.nis,
        nama: i.santri?.namaLengkap || "-",
        tanggal: i.tanggal,
        tanggalSelesai: i.tanggalSelesai || i.tanggal,
        totalHari,
        keterangan: i.keterangan,
      };
    });

  return (
    <AppShell user={user}>
      <IzinClient
        role={user.role}
        bulan={bulan}
        tahun={tahun}
        izins={izins}
      />
    </AppShell>
  );
}
