import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import TagihanClient from "@/components/tagihan/TagihanClient";

export default async function TagihanPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const nis = user.role === "santri" ? user.santri?.nis : undefined;

  const [items, rekening] = await Promise.all([
    prisma.pembayaran.findMany({
      where: nis ? { nis } : undefined,
      include: {
        santri: { select: { nis: true, namaLengkap: true } },
        details: { select: { nominal: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rekeningYayasan.findFirst(),
  ]);

  const tagihan = items.map((t) => {
    const totalDibayar = t.details.reduce((acc, d) => acc + d.nominal, 0);
    const sisa = Math.max(0, t.nominal - totalDibayar);
    const status =
      t.statusVerifikasi === "lunas"
        ? "lunas"
        : t.statusVerifikasi === "ditolak"
        ? "ditolak"
        : totalDibayar > 0
        ? "dicicil"
        : "menunggu";

    return {
      id: t.id,
      nis: t.nis,
      jenis: t.jenis,
      namaPembayaran: t.namaPembayaran,
      nominal: t.nominal,
      bukti: t.bukti,
      status,
      totalDibayar,
      sisa,
      santri: t.santri,
    };
  });

  return (
    <AppShell user={user}>
      <TagihanClient initialTagihan={tagihan} rekening={rekening} />
    </AppShell>
  );
}
