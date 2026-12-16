import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const jenisSchema = z.object({
  nama: z.string().trim().min(1, "Nama kategori wajib diisi"),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = jenisSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Nama tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.jenisPembayaran.create({
      data: { nama: parsed.data.nama },
    });
    return NextResponse.json({ jenis: created }, { status: 201 });
  } catch (error) {
    console.error("Create jenis error:", error);
    return NextResponse.json({ message: "Kategori sudah ada atau gagal disimpan." }, { status: 400 });
  }
}
