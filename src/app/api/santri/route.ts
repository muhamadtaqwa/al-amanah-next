import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { santriSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() || "";

  const santris = await prisma.santri.findMany({
    where: search
      ? {
          OR: [
            { namaLengkap: { contains: search } },
            { nis: { contains: search } },
            { nik: { contains: search } },
          ],
        }
      : undefined,
    orderBy: { nis: "asc" },
  });

  return NextResponse.json({ santris });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = santriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const prefix = data.jenisKelamin === "laki-laki" ? "PA" : "PI";

    const existing = await prisma.santri.findMany({
      where: { nis: { startsWith: prefix } },
      select: { nis: true },
    });

    const maxNum = existing.reduce((max, item) => {
      const n = parseInt(item.nis.slice(2), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);

    const nis = `${prefix}${String(maxNum + 1).padStart(2, "0")}`;
    const hashedPassword = await bcrypt.hash(data.password || "santri123", 10);

    const created = await prisma.$transaction(async (tx) => {
      const account = await tx.user.create({
        data: {
          username: nis,
          password: hashedPassword,
          role: "santri",
        },
      });

      const { password: _pwd, ...santriData } = data;
      return tx.santri.create({
        data: {
          ...santriData,
          userId: account.id,
          nis,
          poinKedisiplinan: 100,
        },
      });
    });

    return NextResponse.json({ santri: created }, { status: 201 });
  } catch (error) {
    console.error("Create santri error:", error);
    return NextResponse.json(
      { message: "Gagal menambah santri." },
      { status: 500 }
    );
  }
}
