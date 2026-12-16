import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import JadwalSholatClient from "@/components/ibadah/JadwalSholatClient";

export default async function JadwalSholatPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <JadwalSholatClient />
    </AppShell>
  );
}
