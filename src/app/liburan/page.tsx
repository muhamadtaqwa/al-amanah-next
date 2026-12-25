import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatJakartaDate } from "@/lib/utils";
import AppShell from "@/components/layout/AppShell";
import LiburanClient from "@/components/liburan/LiburanClient";

export default async function LiburanPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (user.role === "santri") {
    const nis = user.santri?.nis;
    const rows = nis
      ? await prisma.liburan.findMany({
          where: { nis },
          orderBy: [{ tanggalPulang: "desc" }, { id: "desc" }],
        })
      : [];

    const liburans = rows.map((r) => ({
      id: r.id,
      nis: r.nis,
      namaLiburan: r.namaLiburan,
      tanggalPulang: r.tanggalPulang,
      tanggalKembali: r.tanggalKembali,
      penjemput: r.penjemput,
      keterangan: r.keterangan,
      santri: null,
    }));

    return (
      <AppShell user={user}>
        <LiburanClient role={user.role} liburans={liburans} santris={[]} />
      </AppShell>
    );
  }

  if (user.role !== "admin" && user.role !== "ustadz") {
    redirect("/");
  }

  const [rows, santris] = await Promise.all([
    prisma.liburan.findMany({
      include: {
        santri: {
          select: {
            nis: true,
            namaLengkap: true,
            programStudi: true,
          },
        },
      },
      orderBy: [{ tanggalPulang: "desc" }, { id: "desc" }],
      take: 200,
    }),
    user.role === "admin"
      ? prisma.santri.findMany({
          where: { status: "aktif" },
          select: { nis: true, namaLengkap: true, programStudi: true },
          orderBy: { namaLengkap: "asc" },
        })
      : Promise.resolve([]),
  ]);

  const todayStr = formatJakartaDate();

  const liburans = rows
    .map((r) => ({
      id: r.id,
      nis: r.nis,
      namaLiburan: r.namaLiburan,
      tanggalPulang: r.tanggalPulang,
      tanggalKembali: r.tanggalKembali,
      penjemput: r.penjemput,
      keterangan: r.keterangan,
      santri: r.santri,
    }))
    .sort((a, b) => {
      const aDone = Boolean(a.tanggalKembali) && a.tanggalKembali! <= todayStr ? 1 : 0;
      const bDone = Boolean(b.tanggalKembali) && b.tanggalKembali! <= todayStr ? 1 : 0;
      return aDone - bDone;
    });

  return (
    <AppShell user={user}>
      <LiburanClient role={user.role} liburans={liburans} santris={santris} />
    </AppShell>
  );
}
