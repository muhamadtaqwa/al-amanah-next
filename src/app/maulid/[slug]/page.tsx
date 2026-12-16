import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import MaulidShowClient from "@/components/ibadah/MaulidShowClient";

export default async function MaulidShowPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ fasal?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { slug } = await params;
  const sp = await searchParams;
  const initialFasal = Number(sp.fasal || 1);

  return (
    <AppShell user={user}>
      <MaulidShowClient slug={slug} initialFasal={initialFasal} />
    </AppShell>
  );
}
