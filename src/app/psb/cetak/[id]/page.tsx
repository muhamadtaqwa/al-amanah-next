import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PsbCetakClient from "@/components/psb/PsbCetakClient";

export default async function PsbCetakPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nik?: string }>;
}) {
  const { id } = await params;
  const { nik } = await searchParams;
  const psbId = Number(id);
  if (!Number.isInteger(psbId) || psbId <= 0) notFound();

  const [user, psb] = await Promise.all([
    getSessionUser(),
    prisma.psb.findUnique({ where: { id: psbId } }),
  ]);
  if (!psb) notFound();

  const isAdmin = user?.role === "admin";
  if (!isAdmin && (!nik || nik !== psb.nik)) {
    notFound();
  }

  return (
    <PsbCetakClient
      data={{
        ...psb,
        createdAt: psb.createdAt.toISOString(),
      }}
    />
  );
}
