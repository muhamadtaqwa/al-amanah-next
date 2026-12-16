import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { pembayaranSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const jenis = searchParams.get("jenis") || "";
  const status = searchParams.get("status") || "";
  const search = searchParams.get("search")?.trim() || "";

  const items = await prisma.pembayaran.findMany({
    where: {
      ...(jenis ? { jenis } : {}),
      ...(status && status !== "semua"
        ? status === "belum"
          ? { statusVerifikasi: "menunggu", details: { none: {} } }
          : status === "dicicil"
          ? { statusVerifikasi: "menunggu", details: { some: {} } }
          : { statusVerifikasi: status }
        : {}),
      ...(search
        ? {
            OR: [
              { namaPembayaran: { contains: search } },
              { nis: { contains: search } },
              { santri: { namaLengkap: { contains: search } } },
            ],
          }
        : {}),
    },
    include: {
      santri: { select: { nis: true, namaLengkap: true } },
      details: { select: { nominal: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const pembayaran = items.map((p) => {
    const totalDibayar = p.details.reduce((acc, d) => acc + d.nominal, 0);
    const sisa = Math.max(0, p.nominal - totalDibayar);
    const derivedStatus =
      p.statusVerifikasi === "lunas"
        ? "lunas"
        : p.statusVerifikasi === "ditolak"
        ? "ditolak"
        : totalDibayar > 0
        ? "dicicil"
        : "menunggu";

    return {
      id: p.id,
      nis: p.nis,
      jenis: p.jenis,
      namaPembayaran: p.namaPembayaran,
      nominal: p.nominal,
      statusVerifikasi: p.statusVerifikasi,
      bukti: p.bukti,
      tglJatuhTempo: p.tglJatuhTempo,
      santri: p.santri,
      totalDibayar,
      sisa,
      status: derivedStatus,
    };
  });

  return NextResponse.json({ pembayaran });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = pembayaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.pembayaran.create({
      data: {
        ...parsed.data,
        statusVerifikasi: "menunggu",
      },
    });

    return NextResponse.json({ pembayaran: created }, { status: 201 });
  } catch (error) {
    console.error("Create pembayaran error:", error);
    return NextResponse.json({ message: "Gagal membuat tagihan." }, { status: 500 });
  }
}
