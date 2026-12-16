import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { simpanNotifAdzanSchema } from "@/lib/validations";

const FIELD_MAP = {
  subuh: "notifSubuh",
  dzuhur: "notifDzuhur",
  ashar: "notifAshar",
  maghrib: "notifMaghrib",
  isya: "notifIsya",
} as const;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = simpanNotifAdzanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const field = FIELD_MAP[parsed.data.key];
    await prisma.user.update({
      where: { id: user.id },
      data: { [field]: parsed.data.value },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Simpan notif adzan error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan preferensi notifikasi." },
      { status: 500 }
    );
  }
}
