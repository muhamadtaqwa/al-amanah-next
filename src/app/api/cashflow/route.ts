import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { cashflowSchema } from "@/lib/validations";
import { canInputCashflow } from "@/lib/cashflow";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const kategori = searchParams.get("kategori") || "kas_putra";
  const now = new Date();
  const rawBulan = Number(searchParams.get("bulan"));
  const rawTahun = Number(searchParams.get("tahun"));
  const bulan =
    Number.isInteger(rawBulan) && rawBulan >= 1 && rawBulan <= 12
      ? rawBulan
      : now.getMonth() + 1;
  const tahun =
    Number.isInteger(rawTahun) && rawTahun >= 2000 && rawTahun <= 2100
      ? rawTahun
      : now.getFullYear();

  const monthPrefix = `${tahun}-${String(bulan).padStart(2, "0")}`;
  const firstDayOfMonth = `${monthPrefix}-01`;

  const [prevRows, monthRows] = await Promise.all([
    prisma.cashflow.groupBy({
      by: ["tipe"],
      where: {
        kategori,
        tanggal: { lt: firstDayOfMonth },
      },
      _sum: { nominal: true },
    }),
    prisma.cashflow.findMany({
      where: {
        kategori,
        tanggal: { startsWith: monthPrefix },
      },
      orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    }),
  ]);

  let saldoAwal = 0;
  for (const row of prevRows) {
    const val = row._sum.nominal ?? 0;
    saldoAwal += row.tipe === "pemasukan" ? val : -val;
  }

  const items = [...monthRows];
  if (saldoAwal !== 0) {
    items.push({
      id: 0,
      kategori,
      tipe: saldoAwal > 0 ? "pemasukan" : "pengeluaran",
      tanggal: firstDayOfMonth,
      nominal: Math.abs(saldoAwal),
      keterangan: "Saldo Bulan Lalu",
      pembayaranId: null,
      createdAt: new Date(firstDayOfMonth),
      updatedAt: new Date(firstDayOfMonth),
    });
  }

  items.sort((a, b) => {
    if (a.tanggal === b.tanggal) return b.id - a.id;
    return b.tanggal.localeCompare(a.tanggal);
  });

  const pemasukan = items
    .filter((i) => i.tipe === "pemasukan")
    .reduce((sum, i) => sum + i.nominal, 0);
  const pengeluaran = items
    .filter((i) => i.tipe === "pengeluaran")
    .reduce((sum, i) => sum + i.nominal, 0);

  return NextResponse.json({
    cashflow: items,
    kategori,
    bulan,
    tahun,
    saldoAwal,
    pemasukan,
    pengeluaran,
    total: pemasukan - pengeluaran,
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!canInputCashflow(user)) {
    return NextResponse.json(
      { message: "Akses input kas terbatas untuk admin dan bendahara santri (PA01, PA07, PI02)." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = cashflowSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.cashflow.create({ data: parsed.data });
    return NextResponse.json({ cashflow: created }, { status: 201 });
  } catch (error) {
    console.error("Create cashflow error:", error);
    return NextResponse.json({ message: "Gagal menambah cashflow." }, { status: 500 });
  }
}
