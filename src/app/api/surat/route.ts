import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { letterSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = letterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Data tidak valid" },
      { status: 400 }
    );
  }

  const last = await prisma.letter.findFirst({
    where: { kategori: parsed.data.kategori },
    orderBy: { nomorUrut: "desc" },
  });
  const nomorUrut = (last?.nomorUrut || 0) + 1;
  const tgl = new Date(parsed.data.tanggal);
  const kode =
    parsed.data.kategori === "masuk"
      ? "SM"
      : parsed.data.kategori === "keluar"
      ? "SK"
      : "KEP";
  const nomorSurat = `${String(nomorUrut).padStart(3, "0")}/${kode}/PP-AA/${tgl.getFullYear()}`;

  const created = await prisma.letter.create({
    data: {
      kategori: parsed.data.kategori,
      nomorUrut,
      nomorSurat,
      tanggal: tgl,
      perihal: parsed.data.perihal,
      tujuan: parsed.data.tujuan || null,
      isi: parsed.data.isi || null,
      penandatangan: parsed.data.penandatangan || null,
      status: "terbit",
      createdBy: user.id,
    },
  });

  return NextResponse.json({ letter: created }, { status: 201 });
}
