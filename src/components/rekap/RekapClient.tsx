"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import RekapSubmenu from "@/components/rekap/RekapSubmenu";
import { formatRupiah } from "@/lib/utils";

interface RekapJenis {
  jenis: string;
  totalTagihan: number;
  totalLunas: number;
  totalBelum: number;
  totalNominal: number;
  nominalLunas: number;
  nominalBelum: number;
}

interface RekapSantri {
  nis: string;
  nama: string;
  totalTagihan: number;
  totalLunas: number;
  totalNominal: number;
  nominalLunas: number;
  nominalBelum: number;
}

export default function RekapClient({
  rekapJenis,
  rekapSantri,
}: {
  rekapJenis: RekapJenis[];
  rekapSantri: RekapSantri[];
}) {
  const [tab, setTab] = useState<"jenis" | "santri">("jenis");
  const [search, setSearch] = useState("");

  const totalSemua = rekapJenis.reduce((s, r) => s + r.totalNominal, 0);
  const totalLunas = rekapJenis.reduce((s, r) => s + r.nominalLunas, 0);
  const totalBelum = rekapJenis.reduce((s, r) => s + r.nominalBelum, 0);

  const filteredSantri = rekapSantri.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-800">Rekap Keuangan</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Total Tagihan</p>
          <p className="text-base font-bold text-[#3D7ABA] font-mono mt-1">
            {formatRupiah(totalSemua)}
          </p>
        </Card>
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Sudah Masuk</p>
          <p className="text-base font-bold text-emerald-600 font-mono mt-1">
            {formatRupiah(totalLunas)}
          </p>
        </Card>
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Belum Terbayar</p>
          <p className="text-base font-bold text-red-500 font-mono mt-1">
            {formatRupiah(totalBelum)}
          </p>
        </Card>
      </div>

      <RekapSubmenu />

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setTab("jenis")}
          className={`py-2 rounded-full text-xs font-semibold transition ${
            tab === "jenis"
              ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
              : "bg-white text-slate-500"
          }`}
        >
          Per Kategori
        </button>
        <button
          onClick={() => setTab("santri")}
          className={`py-2 rounded-full text-xs font-semibold transition ${
            tab === "santri"
              ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
              : "bg-white text-slate-500"
          }`}
        >
          Per Santri
        </button>
      </div>

      {tab === "jenis" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rekapJenis.length === 0 && (
            <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
              Belum ada data tagihan.
            </Card>
          )}
          {rekapJenis.map((r) => (
            <Card key={r.jenis} className="px-4 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800">{r.jenis}</h3>
                <span className="text-xs text-slate-400">
                  {r.totalLunas}/{r.totalTagihan} Lunas
                </span>
              </div>
              <div className="text-xs space-y-1 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total</span>
                  <span className="font-mono font-semibold">{formatRupiah(r.totalNominal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Masuk</span>
                  <span className="font-mono font-semibold text-emerald-600">
                    {formatRupiah(r.nominalLunas)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tunggakan</span>
                  <span className="font-mono font-semibold text-red-500">
                    {formatRupiah(r.nominalBelum)}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <Input
            placeholder="Cari nama atau NIS santri..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSantri.map((s) => (
              <Card key={s.nis} className="px-4 py-2.5 space-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{s.nama}</p>
                    <p className="text-xs text-slate-400">{s.nis}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {s.totalLunas}/{s.totalTagihan} Lunas
                  </span>
                </div>
                <div className="flex justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-emerald-600 font-mono font-semibold">
                    +{formatRupiah(s.nominalLunas)}
                  </span>
                  <span className="text-red-500 font-mono font-semibold">
                    Sisa {formatRupiah(s.nominalBelum)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
