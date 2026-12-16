import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import QrClient from "@/components/qr/QrClient";

export default async function QrPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <QrClient user={user} />
    </AppShell>
  );
}
