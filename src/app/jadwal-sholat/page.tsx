import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";
import JadwalSholatClient from "@/components/ibadah/JadwalSholatClient";

export default async function JadwalSholatPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const prefs = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      latitude: true,
      longitude: true,
      notifSubuh: true,
      notifDzuhur: true,
      notifAshar: true,
      notifMaghrib: true,
      notifIsya: true,
    },
  });

  return (
    <AppShell user={user}>
      <JadwalSholatClient
        initialLatitude={prefs?.latitude ?? null}
        initialLongitude={prefs?.longitude ?? null}
        initialNotif={{
          subuh: prefs?.notifSubuh ?? false,
          dzuhur: prefs?.notifDzuhur ?? false,
          ashar: prefs?.notifAshar ?? false,
          maghrib: prefs?.notifMaghrib ?? false,
          isya: prefs?.notifIsya ?? false,
        }}
      />
    </AppShell>
  );
}
