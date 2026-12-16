import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import AlQuranClient from "@/components/ibadah/AlQuranClient";

export default async function AlQuranPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <AlQuranClient />
    </AppShell>
  );
}
