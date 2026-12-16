import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import SuratClient from "@/components/surat/SuratClient";

export default async function SuratPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const rows = await prisma.letter.findMany({
    where: { deletedAt: null },
    orderBy: { tanggal: "desc" },
  });

  const letters = rows.map((l) => ({
    id: l.id,
    kategori: l.kategori,
    nomorSurat: l.nomorSurat,
    tanggal: l.tanggal.toISOString().slice(0, 10),
    perihal: l.perihal,
    tujuan: l.tujuan,
  }));

  return (
    <AppShell user={user}>
      <SuratClient letters={letters} />
    </AppShell>
  );
}
