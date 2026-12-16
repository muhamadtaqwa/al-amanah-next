import { prisma } from "@/lib/prisma";
import PsbFormClient from "@/components/psb/PsbFormClient";

export default async function PsbPage() {
  const rekening = await prisma.rekeningYayasan.findFirst();

  return <PsbFormClient rekening={rekening} nomorAdmin="085708075004" />;
}
