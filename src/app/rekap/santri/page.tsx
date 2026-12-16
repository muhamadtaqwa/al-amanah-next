import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import RekapSantriClient from "@/components/rekap/RekapSantriClient";

export default async function RekapSantriPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const santris = await prisma.santri.findMany({
    select: { id: true, nis: true, namaLengkap: true, kamar: true },
    orderBy: { nis: "asc" },
  });

  return (
    <AppShell user={user}>
      <RekapSantriClient santris={santris} />
    </AppShell>
  );
}
