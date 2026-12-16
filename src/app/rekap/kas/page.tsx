import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getRekapByJenis } from "@/lib/rekap";
import AppShell from "@/components/layout/AppShell";
import RekapJenisDetailClient from "@/components/rekap/RekapJenisDetailClient";

export default async function RekapKasPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  const data = await getRekapByJenis("Kas");

  return (
    <AppShell user={user}>
      <RekapJenisDetailClient title="Rekap Kas" {...data} />
    </AppShell>
  );
}
