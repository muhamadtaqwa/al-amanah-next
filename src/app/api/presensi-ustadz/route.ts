import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { presensiUstadzSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !["admin", "ustadz"].includes(user.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = presensiUstadzSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const exists = await prisma.presensiUstadz.findFirst({
      where: { niu: parsed.data.niu, tanggal: parsed.data.tanggal },
    });

    if (exists) {
      return NextResponse.json(
        { message: "Ustadz ini sudah presensi pada tanggal tersebut!" },
        { status: 400 }
      );
    }

    const created = await prisma.presensiUstadz.create({
      data: { ...parsed.data, nip: user.username },
    });

    return NextResponse.json({ presensi: created }, { status: 201 });
  } catch (error) {
    console.error("Create presensi ustadz error:", error);
    return NextResponse.json({ message: "Gagal menyimpan presensi." }, { status: 500 });
  }
}
