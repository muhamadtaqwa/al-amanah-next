import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import MaulidIndexClient from "@/components/ibadah/MaulidIndexClient";

export default async function MaulidPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <MaulidIndexClient />
    </AppShell>
  );
}
