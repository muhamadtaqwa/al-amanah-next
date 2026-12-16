"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import RekapSubmenu from "@/components/rekap/RekapSubmenu";
import { formatRupiah } from "@/lib/utils";
import type { RekapJenisItem } from "@/lib/rekap";

export default function RekapJenisDetailClient({
  title,
  rekap,
  totalSemua,
  totalLunas,
  totalBelum,
}: {
  title: string;
  rekap: RekapJenisItem[];
  totalSemua: number;
  totalLunas: number;
  totalBelum: number;
}) {
  const [search, setSearch] = useState("");

  const filtered = rekap.filter(
    (r) =>
      r.nama.toLowerCase().includes(search.toLowerCase()) ||
      r.nis.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link
          href="/rekap"
          className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#3D7ABA]"
          aria-label="Kembali ke Rekap"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Total Semua</p>
          <p className="text-base font-bold text-[#3D7ABA] font-mono mt-1">
            {formatRupiah(totalSemua)}
          </p>
        </Card>
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Lunas</p>
          <p className="text-base font-bold text-emerald-600 font-mono mt-1">
            {formatRupiah(totalLunas)}
          </p>
        </Card>
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Belum Lunas</p>
          <p className="text-base font-bold text-red-500 font-mono mt-1">
            {formatRupiah(totalBelum)}
          </p>
        </Card>
      </div>

      <RekapSubmenu />

      <Input
        placeholder="Cari nama atau NIS..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada data tagihan.
          </Card>
        )}
        {filtered.map((r) => (
          <Card key={r.nis} className="px-4 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-800 truncate">
                  {r.nama}
                </p>
                <p className="text-xs text-slate-400">{r.nis}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold font-mono text-emerald-600">
                  {formatRupiah(r.nominalLunas)}
                </p>
                <p className="text-[11px] font-mono text-red-500">
                  Sisa {formatRupiah(r.nominalBelum)}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2 space-y-1">
              {r.items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-600 truncate">
                    {it.namaPembayaran}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-slate-700">
                      {formatRupiah(it.nominal)}
                    </span>
                    <Badge
                      variant={it.status === "lunas" ? "success" : "destructive"}
                    >
                      {it.status === "lunas" ? "Lunas" : "Belum"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
