import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEraportJadwalState } from "@/lib/eraport";
import AppShell from "@/components/layout/AppShell";
import EraportClient from "@/components/eraport/EraportClient";

export default async function EraportPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const jadwal = await getEraportJadwalState();

  if (user.role === "santri") {
    const nis = user.santri?.nis;
    const rows =
      nis && jadwal.isOpen
        ? await prisma.eraport.findMany({
            where: { nis },
            orderBy: { createdAt: "desc" },
          })
        : [];

    const eraports = rows.map((r) => ({
      id: r.id,
      nis: r.nis,
      judul: r.judul,
      semester: r.semester,
      tahunAjaran: r.tahunAjaran,
      fileSize: r.fileSize,
      createdAt: r.createdAt.toISOString(),
      santri: null,
    }));

    return (
      <AppShell user={user}>
        <EraportClient
          role={user.role}
          eraports={eraports}
          santris={[]}
          jadwal={jadwal}
        />
      </AppShell>
    );
  }

  if (user.role !== "admin" && user.role !== "ustadz") {
    redirect("/");
  }

  const [rows, santris] = await Promise.all([
    prisma.eraport.findMany({
      include: {
        santri: {
          select: {
            nis: true,
            namaLengkap: true,
            programStudi: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    user.role === "admin"
      ? prisma.santri.findMany({
          where: { status: "aktif" },
          select: { nis: true, namaLengkap: true, programStudi: true },
          orderBy: { namaLengkap: "asc" },
        })
      : Promise.resolve([]),
  ]);

  const eraports = rows.map((r) => ({
    id: r.id,
    nis: r.nis,
    judul: r.judul,
    semester: r.semester,
    tahunAjaran: r.tahunAjaran,
    fileSize: r.fileSize,
    createdAt: r.createdAt.toISOString(),
    santri: r.santri,
  }));

  return (
    <AppShell user={user}>
      <EraportClient
        role={user.role}
        eraports={eraports}
        santris={santris}
        jadwal={jadwal}
      />
    </AppShell>
  );
}
