import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { simpanLokasiSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = simpanLokasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Koordinat tidak valid" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
      },
    });

    return NextResponse.json({
      success: true,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
    });
  } catch (error) {
    console.error("Simpan lokasi error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan lokasi." },
      { status: 500 }
    );
  }
}
