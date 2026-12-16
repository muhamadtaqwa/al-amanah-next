import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const nik = String(body.nik || "").trim();
    if (!nik) {
      return NextResponse.json({ message: "NIK wajib diisi." }, { status: 400 });
    }

    const psb = await prisma.psb.findUnique({ where: { nik } });
    if (!psb) {
      return NextResponse.json({ message: "Data pendaftar tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ hasil: psb });
  } catch (error) {
    console.error("PSB cek error:", error);
    return NextResponse.json({ message: "Gagal memeriksa status." }, { status: 500 });
  }
}
