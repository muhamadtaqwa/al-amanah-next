import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { timelineSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = timelineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.timeline.create({ data: parsed.data });
    return NextResponse.json({ timeline: created }, { status: 201 });
  } catch (error) {
    console.error("Create timeline error:", error);
    return NextResponse.json({ message: "Gagal menambah agenda." }, { status: 500 });
  }
}
