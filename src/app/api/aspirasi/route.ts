import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { aspirasiSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !["admin", "santri"].includes(user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = aspirasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Pesan tidak valid" },
        { status: 400 }
      );
    }

    const namaPengirim = parsed.data.isAnonim
      ? "Anonim"
      : user.santri?.namaLengkap || user.username;

    const created = await prisma.aspirasi.create({
      data: {
        santriId: user.santri?.id || null,
        namaPengirim,
        isAnonim: parsed.data.isAnonim,
        pesan: parsed.data.pesan,
        status: "diterima",
      },
    });

    return NextResponse.json({ aspirasi: created }, { status: 201 });
  } catch (error) {
    console.error("Create aspirasi error:", error);
    return NextResponse.json({ message: "Gagal mengirim aspirasi." }, { status: 500 });
  }
}
