import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import PsbVerifikasiClient from "@/components/psb/PsbVerifikasiClient";

export default async function PsbVerifikasiPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const pendaftar = await prisma.psb.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <AppShell user={user}>
      <PsbVerifikasiClient initialList={pendaftar} />
    </AppShell>
  );
}
