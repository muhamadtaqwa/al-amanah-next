import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { eraportJadwalSchema } from "@/lib/validations";
import { parseJakartaDateTime } from "@/lib/eraport";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json(
      { message: "Hanya admin yang dapat mengatur jadwal E-Rapor." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = eraportJadwalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Jadwal tidak valid" },
        { status: 400 }
      );
    }

    const bukaMulai = parseJakartaDateTime(parsed.data.bukaMulai);
    const bukaSelesai = parseJakartaDateTime(parsed.data.bukaSelesai);
    if (
      Number.isNaN(bukaMulai.getTime()) ||
      Number.isNaN(bukaSelesai.getTime()) ||
      bukaSelesai <= bukaMulai
    ) {
      return NextResponse.json(
        { message: "Waktu selesai harus setelah waktu mulai." },
        { status: 400 }
      );
    }

    const existing = await prisma.eraportSetting.findFirst({
      orderBy: { id: "asc" },
    });

    const setting = existing
      ? await prisma.eraportSetting.update({
          where: { id: existing.id },
          data: { bukaMulai, bukaSelesai },
        })
      : await prisma.eraportSetting.create({
          data: { bukaMulai, bukaSelesai },
        });

    return NextResponse.json({ setting });
  } catch (error) {
    console.error("Update eraport jadwal error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan jadwal E-Rapor." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json(
      { message: "Hanya admin yang dapat menutup akses E-Rapor." },
      { status: 403 }
    );
  }

  try {
    const existing = await prisma.eraportSetting.findFirst({
      orderBy: { id: "asc" },
    });
    if (existing) {
      await prisma.eraportSetting.update({
        where: { id: existing.id },
        data: { bukaMulai: null, bukaSelesai: null },
      });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Close eraport jadwal error:", error);
    return NextResponse.json(
      { message: "Gagal menutup akses E-Rapor." },
      { status: 500 }
    );
  }
}
