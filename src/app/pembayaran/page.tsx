import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import PembayaranClient from "@/components/pembayaran/PembayaranClient";

export default async function PembayaranPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const [items, santris, jenisPembayaran] = await Promise.all([
    prisma.pembayaran.findMany({
      include: {
        santri: { select: { nis: true, namaLengkap: true } },
        details: { select: { nominal: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.santri.findMany({
      where: { status: "aktif" },
      select: { nis: true, namaLengkap: true },
      orderBy: { nis: "asc" },
    }),
    prisma.jenisPembayaran.findMany({ orderBy: { id: "asc" } }),
  ]);

  const initialPembayaran = items.map((p) => {
    const totalDibayar = p.details.reduce((acc, d) => acc + d.nominal, 0);
    const sisa = Math.max(0, p.nominal - totalDibayar);
    const status =
      p.statusVerifikasi === "lunas"
        ? "lunas"
        : p.statusVerifikasi === "ditolak"
        ? "ditolak"
        : totalDibayar > 0
        ? "dicicil"
        : "menunggu";

    return {
      id: p.id,
      nis: p.nis,
      jenis: p.jenis,
      namaPembayaran: p.namaPembayaran,
      nominal: p.nominal,
      statusVerifikasi: p.statusVerifikasi,
      bukti: p.bukti,
      tglJatuhTempo: p.tglJatuhTempo,
      santri: p.santri,
      totalDibayar,
      sisa,
      status,
    };
  });

  return (
    <AppShell user={user}>
      <PembayaranClient
        initialPembayaran={initialPembayaran}
        santris={santris}
        initialJenis={jenisPembayaran}
      />
    </AppShell>
  );
}
