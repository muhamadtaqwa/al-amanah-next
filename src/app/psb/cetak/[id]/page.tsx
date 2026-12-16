import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PsbCetakClient from "@/components/psb/PsbCetakClient";

export default async function PsbCetakPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const psbId = Number(id);
  if (!psbId || Number.isNaN(psbId)) notFound();

  const psb = await prisma.psb.findUnique({ where: { id: psbId } });
  if (!psb) notFound();

  return (
    <PsbCetakClient
      data={{
        ...psb,
        createdAt: psb.createdAt.toISOString(),
      }}
    />
  );
}
