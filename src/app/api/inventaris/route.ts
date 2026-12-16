import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { inventarisSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = inventarisSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.inventaris.create({ data: parsed.data });
    return NextResponse.json({ inventaris: created }, { status: 201 });
  } catch (error) {
    console.error("Create inventaris error:", error);
    return NextResponse.json({ message: "Kode barang sudah dipakai atau gagal disimpan." }, { status: 400 });
  }
}
