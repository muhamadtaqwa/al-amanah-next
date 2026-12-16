import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const psbCekSchema = z.object({
  nik: z.string().trim().min(1, "NIK wajib diisi."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = psbCekSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "NIK wajib diisi." },
        { status: 400 }
      );
    }

    const psb = await prisma.psb.findUnique({ where: { nik: parsed.data.nik } });
    if (!psb) {
      return NextResponse.json({ message: "Data pendaftar tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ hasil: psb });
  } catch (error) {
    console.error("PSB cek error:", error);
    return NextResponse.json({ message: "Gagal memeriksa status." }, { status: 500 });
  }
}
