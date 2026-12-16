import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import SantriClient from "@/components/santri/SantriClient";

export default async function SantriPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const santris = await prisma.santri.findMany({
    orderBy: { nis: "asc" },
  });

  return (
    <AppShell user={user}>
      <SantriClient initialSantris={santris} />
    </AppShell>
  );
}
