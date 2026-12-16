import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ustadzSchema } from "@/lib/validations";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const ustadzs = await prisma.ustadz.findMany({ orderBy: { niu: "asc" } });
  return NextResponse.json({ ustadzs });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = ustadzSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.ustadz.findMany({ select: { niu: true } });
    const maxNum = existing.reduce((max, item) => {
      const n = parseInt(item.niu.replace(/\D/g, ""), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);

    const niu = `U${String(maxNum + 1).padStart(2, "0")}`;
    const hashedPassword = await bcrypt.hash(data.password || "ustadz123", 10);

    const created = await prisma.$transaction(async (tx) => {
      const account = await tx.user.create({
        data: {
          username: niu,
          password: hashedPassword,
          role: "ustadz",
        },
      });
      const { password: _pwd, ...ustadzData } = data;
      return tx.ustadz.create({
        data: {
          ...ustadzData,
          userId: account.id,
          niu,
        },
      });
    });

    return NextResponse.json({ ustadz: created }, { status: 201 });
  } catch (error) {
    console.error("Create ustadz error:", error);
    return NextResponse.json({ message: "Gagal menambah ustadz." }, { status: 500 });
  }
}
