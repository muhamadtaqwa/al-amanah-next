import { prisma } from "@/lib/prisma";

export const REKAP_SUBMENU = [
  {
    label: "Santri",
    path: "/rekap/santri",
    bg: "bg-[#3D7ABA]/10",
    text: "text-[#3D7ABA]",
  },
  {
    label: "SPP",
    path: "/rekap/spp",
    bg: "bg-[#20B5E8]/10",
    text: "text-[#20B5E8]",
  },
  {
    label: "Kitab",
    path: "/rekap/kitab",
    bg: "bg-orange-50",
    text: "text-orange-600",
  },
  {
    label: "Kas",
    path: "/rekap/kas",
    bg: "bg-pink-50",
    text: "text-pink-600",
  },
  {
    label: "Anjem",
    path: "/rekap/anjem",
    bg: "bg-purple-50",
    text: "text-purple-600",
  },
];

export interface RekapJenisItem {
  nis: string;
  nama: string;
  totalTagihan: number;
  totalLunas: number;
  totalBelum: number;
  totalNominal: number;
  nominalLunas: number;
  nominalBelum: number;
  items: {
    id: number;
    namaPembayaran: string;
    nominal: number;
    status: string;
  }[];
}

export async function getRekapByJenis(jenis: string) {
  const rows = await prisma.pembayaran.findMany({
    where: { jenis },
    include: {
      santri: { select: { namaLengkap: true } },
      details: { select: { nominal: true } },
    },
    orderBy: { id: "asc" },
  });

  const byNis = new Map<string, RekapJenisItem>();

  for (const row of rows) {
    const namaSantri = row.santri?.namaLengkap || "";
    const dibayar = row.details.reduce((acc, d) => acc + d.nominal, 0);
    const isLunas = row.statusVerifikasi === "lunas";

    const cur = byNis.get(row.nis) || {
      nis: row.nis,
      nama: namaSantri || "-",
      totalTagihan: 0,
      totalLunas: 0,
      totalBelum: 0,
      totalNominal: 0,
      nominalLunas: 0,
      nominalBelum: 0,
      items: [],
    };

    cur.totalTagihan += 1;
    if (isLunas) cur.totalLunas += 1;
    else cur.totalBelum += 1;
    cur.totalNominal += row.nominal;
    cur.nominalLunas += dibayar;
    cur.nominalBelum += Math.max(0, row.nominal - dibayar);
    cur.items.push({
      id: row.id,
      namaPembayaran: row.namaPembayaran.replace(` - ${namaSantri}`, ""),
      nominal: row.nominal,
      status: isLunas ? "lunas" : "belum",
    });

    byNis.set(row.nis, cur);
  }

  const rekap = Array.from(byNis.values()).sort((a, b) =>
    a.nis.localeCompare(b.nis, undefined, { numeric: true })
  );

  const totalSemua = rekap.reduce((s, r) => s + r.totalNominal, 0);
  const totalLunas = rekap.reduce((s, r) => s + r.nominalLunas, 0);
  const totalBelum = rekap.reduce((s, r) => s + r.nominalBelum, 0);

  return { rekap, totalSemua, totalLunas, totalBelum };
}
