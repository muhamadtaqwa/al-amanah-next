import type { Prisma } from "@prisma/client";
import { formatJakartaDate } from "./utils";

export const NIS_BENDAHARA = ["PA01", "PA07", "PI02"];

export const KATEGORI_CASHFLOW = [
  { key: "kas_putra", label: "Kas Putra", pdfTitle: "Kas Santri Putra" },
  { key: "kas_putri", label: "Kas Putri", pdfTitle: "Kas Santri Putri" },
  { key: "anjem", label: "Anjem", pdfTitle: "Kas Antar Jemput (Anjem)" },
  { key: "spp", label: "SPP Cash", pdfTitle: "Kas SPP Cash" },
  { key: "operasional", label: "Operasional", pdfTitle: "Kas Operasional" },
  { key: "tahlil", label: "Tahlil", pdfTitle: "Kas Tahlil" },
  { key: "khotmil", label: "Khotmil", pdfTitle: "Kas Khotmil" },
  { key: "mesin_cuci", label: "Mesin Cuci Putra", pdfTitle: "Kas Mesin Cuci Putra" },
  { key: "mesin_cuci_putri", label: "Mesin Cuci Putri", pdfTitle: "Kas Mesin Cuci Putri" },
] as const;

export function canInputCashflow(user: {
  role: string;
  santri?: { nis: string } | null;
} | null): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return user.role === "santri" && !!user.santri?.nis && NIS_BENDAHARA.includes(user.santri.nis);
}

export async function catatCashflowOtomatis(
  tx: Prisma.TransactionClient,
  pembayaran: {
    id: number;
    nis: string;
    jenis: string;
    namaPembayaran: string;
    nominal: number;
  },
  santriNama?: string | null
) {
  let kategoriCashflow: string | null = null;
  if (pembayaran.jenis === "Kas") {
    kategoriCashflow = pembayaran.nis.startsWith("PA") ? "kas_putra" : "kas_putri";
  } else if (pembayaran.jenis === "Anjem") {
    kategoriCashflow = "anjem";
  }

  if (!kategoriCashflow) return;

  const todayStr = formatJakartaDate();
  await tx.cashflow.create({
    data: {
      kategori: kategoriCashflow,
      tipe: "pemasukan",
      tanggal: todayStr,
      nominal: pembayaran.nominal,
      keterangan: `${santriNama || pembayaran.nis} - ${pembayaran.namaPembayaran}`,
      pembayaranId: pembayaran.id,
    },
  });
}
