"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import RekapSubmenu from "@/components/rekap/RekapSubmenu";
import { formatRupiah } from "@/lib/utils";

interface SantriRow {
  id: number;
  nis: string;
  namaLengkap: string;
  kamar: string | null;
}

interface SantriDetailItem {
  jenis: string;
  totalNominal: number;
  nominalLunas: number;
  nominalBelum: number;
  totalBelum: number;
}

export default function RekapSantriClient({
  santris,
}: {
  santris: SantriRow[];
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<SantriRow | null>(null);
  const [detail, setDetail] = useState<SantriDetailItem[]>([]);

  const filtered = santris.filter(
    (s) =>
      s.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase())
  );

  const handleLihat = async (nis: string) => {
    setOpen(true);
    setLoading(true);
    setDetail([]);
    try {
      const res = await fetch(`/api/rekap/santri/${encodeURIComponent(nis)}`);
      const json = (await res.json()) as {
        santri?: SantriRow;
        rekap?: SantriDetailItem[];
      };
      setSelected(json.santri || null);
      setDetail(json.rekap || []);
    } finally {
      setLoading(false);
    }
  };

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
        <h2 className="text-lg font-bold text-slate-800">Rekap Per Santri</h2>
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
            Data santri tidak ditemukan.
          </Card>
        )}
        {filtered.map((s) => (
          <Card
            key={s.id}
            className="px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="font-bold text-sm text-slate-800 truncate">
                {s.namaLengkap}
              </p>
              <p className="text-xs text-slate-400">
                {s.nis} {s.kamar ? `• Kamar ${s.kamar}` : ""}
              </p>
            </div>
            <Button
              size="sm"
              className="shrink-0"
              onClick={() => void handleLihat(s.nis)}
            >
              Lihat
            </Button>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selected ? `${selected.namaLengkap} (${selected.nis})` : "Detail Rekap"}
            </DialogTitle>
          </DialogHeader>
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-6">Memuat...</p>
          ) : detail.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Belum ada data pembayaran.
            </p>
          ) : (
            <div className="space-y-2.5">
              {detail.map((d) => (
                <div
                  key={d.jenis}
                  className="rounded-2xl border border-slate-100 p-3 space-y-1 text-xs"
                >
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{d.jenis}</span>
                    <span className="font-mono text-[#3D7ABA]">
                      {formatRupiah(d.totalNominal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Sudah Dibayar</span>
                    <span className="font-mono text-emerald-600 font-semibold">
                      {formatRupiah(d.nominalLunas)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Belum Dibayar ({d.totalBelum} tagihan)</span>
                    <span className="font-mono text-red-500 font-semibold">
                      {formatRupiah(d.nominalBelum)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
