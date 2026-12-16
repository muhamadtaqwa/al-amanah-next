import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import UstadzClient from "@/components/ustadz/UstadzClient";

export default async function UstadzPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const ustadzs = await prisma.ustadz.findMany({
    orderBy: { niu: "asc" },
  });

  return (
    <AppShell user={user}>
      <UstadzClient initialUstadzs={ustadzs} />
    </AppShell>
  );
}
