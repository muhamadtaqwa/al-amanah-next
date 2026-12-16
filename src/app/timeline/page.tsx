import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import TimelineClient from "@/components/timeline/TimelineClient";

export default async function TimelinePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const items = await prisma.timeline.findMany({
    where: { tanggal: { gte: today } },
    orderBy: [{ tanggal: "asc" }, { waktu: "asc" }],
  });

  return (
    <AppShell user={user}>
      <TimelineClient isAdmin={user.role === "admin"} items={items} />
    </AppShell>
  );
}
