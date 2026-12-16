"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PresensiSantriClient({
  mode,
  tanggal,
  bulan,
  tahun,
  hadir,
  izin,
  tidakHadir,
  rekap,
}: {
  mode: string;
  tanggal: string;
  bulan: number;
  tahun: number;
  hadir: { nis: string; nama: string; jam: string }[];
  izin: { nis: string; nama: string; keterangan: string }[];
  tidakHadir: { nis: string; nama: string }[];
  rekap: { nis: string; nama: string; totalHadir: number; totalIzin: number; totalTidak: number }[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"hadir" | "izin" | "tidak">("hadir");

  const go = (nextMode: string, nextBulan = bulan, nextTahun = tahun, nextTanggal = tanggal) => {
    router.push(
      `/presensi-santri?mode=${nextMode}&tanggal=${nextTanggal}&bulan=${nextBulan}&tahun=${nextTahun}`
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Presensi Santri</h2>
        {mode === "bulanan" && (
          <Button
            size="icon"
            onClick={() => window.print()}
            className="print:hidden shrink-0"
            aria-label="Ekspor PDF"
            title="Ekspor PDF"
          >
            <Printer className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 print:hidden">
        {["harian", "mingguan", "bulanan"].map((m) => (
          <button
            key={m}
            onClick={() => go(m)}
            className={`py-2 rounded-full text-xs font-semibold capitalize transition ${
              mode === m
                ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
                : "bg-white text-slate-500"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === "harian" && (
        <>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => go("harian", bulan, tahun, e.target.value)}
            className="w-full h-10 rounded-2xl border border-slate-200 bg-white px-4 text-sm"
          />

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setTab("hadir")}
              className={`py-2 rounded-full text-xs font-semibold ${
                tab === "hadir" ? "bg-emerald-500 text-white" : "bg-white text-slate-500"
              }`}
            >
              Hadir ({hadir.length})
            </button>
            <button
              onClick={() => setTab("izin")}
              className={`py-2 rounded-full text-xs font-semibold ${
                tab === "izin" ? "bg-amber-500 text-white" : "bg-white text-slate-500"
              }`}
            >
              Izin ({izin.length})
            </button>
            <button
              onClick={() => setTab("tidak")}
              className={`py-2 rounded-full text-xs font-semibold ${
                tab === "tidak" ? "bg-red-500 text-white" : "bg-white text-slate-500"
              }`}
            >
              Tidak ({tidakHadir.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {tab === "hadir" &&
              hadir.map((h) => (
                <Card key={h.nis} className="px-3.5 py-2 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{h.nama}</p>
                    <p className="text-xs text-slate-400">{h.nis}</p>
                  </div>
                  <span className="text-xs font-mono text-emerald-600">{h.jam.slice(0, 5)}</span>
                </Card>
              ))}
            {tab === "izin" &&
              izin.map((i) => (
                <Card key={i.nis} className="px-3.5 py-2">
                  <p className="font-semibold text-sm">{i.nama}</p>
                  <p className="text-xs text-slate-400">{i.nis}</p>
                  <p className="text-xs text-amber-600 mt-1 italic">{i.keterangan}</p>
                </Card>
              ))}
            {tab === "tidak" &&
              tidakHadir.map((t) => (
                <Card key={t.nis} className="px-3.5 py-2">
                  <p className="font-semibold text-sm">{t.nama}</p>
                  <p className="text-xs text-slate-400">{t.nis}</p>
                </Card>
              ))}
          </div>
        </>
      )}

      {mode !== "harian" && (
        <>
          {mode === "bulanan" && (
            <div className="grid grid-cols-2 gap-2 print:hidden">
              <select
                value={bulan}
                onChange={(e) => go("bulanan", Number(e.target.value), tahun)}
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((b) => (
                  <option key={b} value={b}>
                    {new Date(2024, b - 1).toLocaleDateString("id-ID", { month: "long" })}
                  </option>
                ))}
              </select>
              <select
                value={tahun}
                onChange={(e) => go("bulanan", bulan, Number(e.target.value))}
                className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
              >
                {Array.from({ length: 5 }, (_, i) => 2026 - i).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {rekap.map((r) => (
              <Card key={r.nis} className="px-3.5 py-2 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{r.nama}</p>
                  <p className="text-xs text-slate-400">{r.nis}</p>
                </div>
                <div className="flex gap-3 text-center text-xs">
                  <div>
                    <p className="font-bold text-emerald-600">{r.totalHadir}</p>
                    <p className="text-[10px] text-slate-400">Hadir</p>
                  </div>
                  <div>
                    <p className="font-bold text-amber-500">{r.totalIzin}</p>
                    <p className="text-[10px] text-slate-400">Izin</p>
                  </div>
                  <div>
                    <p className="font-bold text-red-500">{r.totalTidak}</p>
                    <p className="text-[10px] text-slate-400">Tidak</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
