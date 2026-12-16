import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import PinjamGedungClient from "@/components/pinjam-gedung/PinjamGedungClient";

export default async function PinjamGedungPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const items = await prisma.pinjamGedung.findMany({
    orderBy: { tanggalMulai: "desc" },
  });

  return (
    <AppShell user={user}>
      <PinjamGedungClient items={items} />
    </AppShell>
  );
}
