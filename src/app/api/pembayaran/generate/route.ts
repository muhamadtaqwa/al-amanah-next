import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { generatePembayaranSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = generatePembayaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const kecualikan = data.kecualikan
      ? data.kecualikan
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const namaPembayaran =
      data.jenis === "SPP"
        ? `${data.semester || "Semester"} ${data.tahun || new Date().getFullYear()}`
        : data.jenis === "Kas"
        ? `${data.bulan || "Bulan"} ${data.tahun || new Date().getFullYear()}`
        : data.namaPembayaran || data.jenis;

    const santris = await prisma.santri.findMany({
      where: {
        status: "aktif",
        ...(data.jenis === "Kas" && data.target === "putra"
          ? { nis: { startsWith: "PA" } }
          : {}),
        ...(data.jenis === "Kas" && data.target === "putri"
          ? { nis: { startsWith: "PI" } }
          : {}),
        ...(kecualikan.length > 0 ? { nis: { notIn: kecualikan } } : {}),
      },
      select: { nis: true },
    });

    if (santris.length > 0) {
      await prisma.pembayaran.createMany({
        data: santris.map((s) => ({
          nis: s.nis,
          jenis: data.jenis,
          namaPembayaran,
          nominal: data.nominal,
          tglJatuhTempo: data.tglJatuhTempo || null,
          statusVerifikasi: "menunggu",
        })),
      });
    }

    return NextResponse.json({ count: santris.length });
  } catch (error) {
    console.error("Generate pembayaran error:", error);
    return NextResponse.json({ message: "Gagal generate tagihan." }, { status: 500 });
  }
}
