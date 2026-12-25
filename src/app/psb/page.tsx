import { prisma } from "@/lib/prisma";
import PsbFormClient from "@/components/psb/PsbFormClient";

export const dynamic = "force-dynamic";

export default async function PsbPage() {
  const rekening = await prisma.rekeningYayasan.findFirst();

  return <PsbFormClient rekening={rekening} nomorAdmin="085708075004" />;
}
