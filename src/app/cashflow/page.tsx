import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canInputCashflow } from "@/lib/cashflow";
import AppShell from "@/components/layout/AppShell";
import CashflowClient from "@/components/cashflow/CashflowClient";

export default async function CashflowPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; bulan?: string; tahun?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const now = new Date();
  const kategori = params.kategori || "kas_putra";
  const bulan = Number(params.bulan || now.getMonth() + 1);
  const tahun = Number(params.tahun || now.getFullYear());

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

  const items = monthRows.map((r) => ({
    id: r.id,
    kategori: r.kategori,
    tipe: r.tipe,
    tanggal: r.tanggal,
    nominal: r.nominal,
    keterangan: r.keterangan,
  }));

  if (saldoAwal !== 0) {
    items.push({
      id: 0,
      kategori,
      tipe: saldoAwal > 0 ? "pemasukan" : "pengeluaran",
      tanggal: firstDayOfMonth,
      nominal: Math.abs(saldoAwal),
      keterangan: "Saldo Bulan Lalu",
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

  return (
    <AppShell user={user}>
      <CashflowClient
        initialCashflow={items}
        initialKategori={kategori}
        initialBulan={bulan}
        initialTahun={tahun}
        initialPemasukan={pemasukan}
        initialPengeluaran={pengeluaran}
        canInput={canInputCashflow(user)}
      />
    </AppShell>
  );
}
