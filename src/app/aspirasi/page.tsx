import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import AspirasiClient from "@/components/aspirasi/AspirasiClient";

export default async function AspirasiPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!["admin", "santri"].includes(user.role)) redirect("/");

  const isAdmin = user.role === "admin";
  const rows = await prisma.aspirasi.findMany({
    where: isAdmin ? undefined : { santriId: user.santri?.id || 0 },
    orderBy: { createdAt: "desc" },
  });

  const list = rows.map((a) => ({
    id: a.id,
    namaPengirim: a.namaPengirim,
    pesan: a.pesan,
    status: a.status,
    tanggapan: a.tanggapan,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <AppShell user={user}>
      <AspirasiClient isAdmin={isAdmin} list={list} />
    </AppShell>
  );
}
