import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { pinjamGedungSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = pinjamGedungSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.pinjamGedung.create({ data: parsed.data });
    return NextResponse.json({ pinjam: created }, { status: 201 });
  } catch (error) {
    console.error("Create pinjam gedung error:", error);
    return NextResponse.json({ message: "Gagal menyimpan peminjaman." }, { status: 500 });
  }
}
