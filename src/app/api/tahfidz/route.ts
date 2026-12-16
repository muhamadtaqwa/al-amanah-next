import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { tahfidzSchema } from "@/lib/validations";
import { NIS_PENYIMAK } from "@/lib/tahfidz";

export async function POST(request: Request) {
  const user = await getSessionUser();
  const canInput =
    user &&
    (user.role === "admin" ||
      user.role === "ustadz" ||
      (user.role === "santri" &&
        user.santri?.nis &&
        NIS_PENYIMAK.includes(user.santri.nis)));

  if (!canInput) {
    return NextResponse.json(
      { message: "Akses terbatas untuk admin, ustadz, dan santri penyimak." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = tahfidzSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.tahfidz.create({ data: parsed.data });
    return NextResponse.json({ tahfidz: created }, { status: 201 });
  } catch (error) {
    console.error("Create tahfidz error:", error);
    return NextResponse.json({ message: "Gagal mencatat setoran." }, { status: 500 });
  }
}
