import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import InventarisClient from "@/components/inventaris/InventarisClient";

export default async function InventarisPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const items = await prisma.inventaris.findMany({ orderBy: { id: "desc" } });

  return (
    <AppShell user={user}>
      <InventarisClient items={items} />
    </AppShell>
  );
}
