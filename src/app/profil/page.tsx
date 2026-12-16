import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import ProfilClient from "@/components/profil/ProfilClient";

export default async function ProfilPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [santriDetail, ustadzDetail] = await Promise.all([
    user.role === "santri" && user.santri
      ? prisma.santri.findUnique({ where: { id: user.santri.id } })
      : null,
    user.role === "ustadz" && user.ustadz
      ? prisma.ustadz.findUnique({ where: { id: user.ustadz.id } })
      : null,
  ]);

  return (
    <AppShell user={user}>
      <ProfilClient
        user={user}
        santriDetail={santriDetail}
        ustadzDetail={ustadzDetail}
      />
    </AppShell>
  );
}
