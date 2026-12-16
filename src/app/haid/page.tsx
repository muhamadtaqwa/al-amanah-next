import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import HaidClient from "@/components/haid/HaidClient";
import { getNowMs } from "@/lib/utils";

function startOfDayMs(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function diffDaysStartOfDay(from: Date, nowMs: number) {
  const todayStart = startOfDayMs(new Date(nowMs));
  const fromStart = startOfDayMs(from);
  return Math.max(0, Math.round((todayStart - fromStart) / 86400000));
}

export default async function HaidPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const isAdmin = user.role === "admin";
  const isSantriPutri =
    user.role === "santri" && !!user.santri?.nis && user.santri.nis.startsWith("PI");

  if (!isAdmin && !isSantriPutri) redirect("/");

  const now = getNowMs();

  if (isAdmin) {
    const [aktifRows, riwayatRows, santriPutriList] = await Promise.all([
      prisma.haidRecord.findMany({
        where: { tglSelesai: null },
        include: {
          santri: { select: { id: true, nis: true, namaLengkap: true, kamar: true } },
        },
        orderBy: { tglMulai: "asc" },
      }),
      prisma.haidRecord.findMany({
        include: {
          santri: { select: { id: true, nis: true, namaLengkap: true } },
        },
        orderBy: { tglMulai: "desc" },
        take: 100,
      }),
      prisma.santri.findMany({
        where: { nis: { startsWith: "PI" } },
        select: { id: true, nis: true, namaLengkap: true, kamar: true },
        orderBy: { namaLengkap: "asc" },
      }),
    ]);

    const haidAktif = aktifRows.map((item) => {
      const hariKe = diffDaysStartOfDay(item.tglMulai, now) + 1;
      return {
        id: item.id,
        nis: item.santri.nis,
        nama: item.santri.namaLengkap,
        kamar: item.santri.kamar,
        tglMulai: item.tglMulai.toISOString(),
        hariKe,
        isIstihadhah: hariKe > 15,
        catatan: item.catatan,
      };
    });

    const riwayat = riwayatRows.map((item) => ({
      id: item.id,
      nis: item.santri.nis,
      nama: item.santri.namaLengkap,
      tglMulai: item.tglMulai.toISOString(),
      tglSelesai: item.tglSelesai?.toISOString() || null,
      durasiHari: item.durasiHari,
      status: item.status,
      catatan: item.catatan,
    }));

    return (
      <AppShell user={user}>
        <HaidClient
          isAdmin
          haidAktif={haidAktif}
          riwayat={riwayat}
          santriPutriList={santriPutriList}
          activeSelf={null}
          masaSuciHari={null}
        />
      </AppShell>
    );
  }

  const santriId = user.santri!.id;
  const rows = await prisma.haidRecord.findMany({
    where: { santriId },
    orderBy: { tglMulai: "desc" },
  });

  const active = rows.find((r) => !r.tglSelesai) || null;
  const activeHariKe = active ? diffDaysStartOfDay(active.tglMulai, now) + 1 : 0;
  const activeSelf = active
    ? {
        id: active.id,
        tglMulai: active.tglMulai.toISOString(),
        hariKe: activeHariKe,
        isIstihadhah: activeHariKe > 15,
      }
    : null;

  const lastCompleted = rows.find((r) => !!r.tglSelesai) || null;
  const masaSuciHari =
    !activeSelf && lastCompleted?.tglSelesai
      ? diffDaysStartOfDay(lastCompleted.tglSelesai, now)
      : null;

  const riwayat = rows.map((item) => ({
    id: item.id,
    nis: user.santri!.nis,
    nama: user.santri!.namaLengkap,
    tglMulai: item.tglMulai.toISOString(),
    tglSelesai: item.tglSelesai?.toISOString() || null,
    durasiHari: item.durasiHari,
    status: item.status,
    catatan: item.catatan,
  }));

  return (
    <AppShell user={user}>
      <HaidClient
        isAdmin={false}
        haidAktif={[]}
        riwayat={riwayat}
        santriPutriList={[]}
        activeSelf={activeSelf}
        masaSuciHari={masaSuciHari}
      />
    </AppShell>
  );
}
