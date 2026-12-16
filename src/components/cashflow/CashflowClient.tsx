"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Pencil, Trash2, ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { KATEGORI_CASHFLOW } from "@/lib/cashflow";
import { formatRupiah } from "@/lib/utils";

export interface CashflowItem {
  id: number;
  kategori: string;
  tipe: string;
  tanggal: string;
  nominal: number;
  keterangan: string;
}

export default function CashflowClient({
  initialCashflow,
  initialKategori,
  initialBulan,
  initialTahun,
  initialPemasukan,
  initialPengeluaran,
  canInput,
}: {
  initialCashflow: CashflowItem[];
  initialKategori: string;
  initialBulan: number;
  initialTahun: number;
  initialPemasukan: number;
  initialPengeluaran: number;
  canInput: boolean;
}) {
  const [cashflow, setCashflow] = useState<CashflowItem[]>(initialCashflow);
  const [kategori, setKategori] = useState(initialKategori);
  const [bulan, setBulan] = useState(initialBulan);
  const [tahun, setTahun] = useState(initialTahun);
  const [pemasukan, setPemasukan] = useState(initialPemasukan);
  const [pengeluaran, setPengeluaran] = useState(initialPengeluaran);

  const [showPopup, setShowPopup] = useState(false);
  const [popupType, setPopupType] = useState<"pemasukan" | "pengeluaran">("pemasukan");
  const [editItem, setEditItem] = useState<CashflowItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    tanggal: "",
    nominal: "",
    keterangan: "",
  });

  const total = pemasukan - pengeluaran;

  const loadData = async (k = kategori, b = bulan, t = tahun) => {
    setKategori(k);
    setBulan(b);
    setTahun(t);
    const res = await fetch(
      `/api/cashflow?kategori=${encodeURIComponent(k)}&bulan=${b}&tahun=${t}`
    );
    if (res.ok) {
      const json = await res.json();
      setCashflow(json.cashflow);
      setPemasukan(json.pemasukan);
      setPengeluaran(json.pengeluaran);
    }
  };

  const bukaTambah = (tipe: "pemasukan" | "pengeluaran") => {
    setPopupType(tipe);
    setEditItem(null);
    setForm({
      tanggal: new Date().toISOString().slice(0, 10),
      nominal: "",
      keterangan: "",
    });
    setShowPopup(true);
  };

  const bukaEdit = (item: CashflowItem) => {
    setEditItem(item);
    setPopupType(item.tipe as "pemasukan" | "pengeluaran");
    setForm({
      tanggal: item.tanggal,
      nominal: String(item.nominal),
      keterangan: item.keterangan,
    });
    setShowPopup(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editItem ? `/api/cashflow/${editItem.id}` : "/api/cashflow";
      const method = editItem ? "PUT" : "POST";
      const payload = editItem ? form : { ...form, kategori, tipe: popupType };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan.");
        return;
      }
      toast.success(editItem ? "Data diupdate!" : "Data ditambah!");
      setShowPopup(false);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: CashflowItem) => {
    if (!confirm(`Hapus transaksi "${item.keterangan}"?`)) return;
    const res = await fetch(`/api/cashflow/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Data dihapus!");
      await loadData();
    } else {
      toast.error("Gagal menghapus.");
    }
  };

  const prevBulan = () => {
    const b = bulan === 1 ? 12 : bulan - 1;
    const t = bulan === 1 ? tahun - 1 : tahun;
    loadData(kategori, b, t);
  };

  const nextBulan = () => {
    const b = bulan === 12 ? 1 : bulan + 1;
    const t = bulan === 12 ? tahun + 1 : tahun;
    loadData(kategori, b, t);
  };

  const namaBulan = new Date(tahun, bulan - 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const formatTanggal = (tgl: string) =>
    new Date(`${tgl}T12:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Cashflow</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          className="print:hidden"
        >
          <Printer className="w-4 h-4 text-[#3D7ABA]" />
          Cetak / PDF
        </Button>
      </div>

      <select
        value={kategori}
        onChange={(e) => loadData(e.target.value, bulan, tahun)}
        className="w-full h-11 bg-white border border-slate-200 rounded-2xl px-4 text-sm font-semibold text-slate-700 shadow-sm print:hidden"
      >
        {KATEGORI_CASHFLOW.map((k) => (
          <option key={k.key} value={k.key}>
            {k.label}
          </option>
        ))}
      </select>

      <div className="grid grid-cols-2 gap-2.5">
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Pemasukan</p>
          <p className="text-base font-bold text-emerald-600 mt-1 font-mono">
            {formatRupiah(pemasukan)}
          </p>
        </Card>
        <Card className="px-4 py-2.5">
          <p className="text-xs text-slate-400">Pengeluaran</p>
          <p className="text-base font-bold text-red-500 mt-1 font-mono">
            {formatRupiah(pengeluaran)}
          </p>
        </Card>
      </div>

      <Card className="px-4 py-2.5 flex justify-between items-center">
        <span className="text-sm text-slate-500">Total Saldo</span>
        <span
          className={`text-base font-extrabold font-mono ${
            total >= 0 ? "text-[#3D7ABA]" : "text-red-500"
          }`}
        >
          {formatRupiah(total)}
        </span>
      </Card>

      {canInput && (
        <div className="grid grid-cols-2 gap-2 print:hidden">
          <button
            onClick={() => bukaTambah("pemasukan")}
            className="bg-emerald-500 text-white py-2.5 rounded-2xl text-sm font-semibold shadow-md active:scale-95 transition"
          >
            + Pemasukan
          </button>
          <button
            onClick={() => bukaTambah("pengeluaran")}
            className="bg-red-500 text-white py-2.5 rounded-2xl text-sm font-semibold shadow-md active:scale-95 transition"
          >
            - Pengeluaran
          </button>
        </div>
      )}

      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={prevBulan}
          className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#3D7ABA]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <p className="text-sm font-bold text-slate-700 capitalize">{namaBulan}</p>
        <button
          onClick={nextBulan}
          className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#3D7ABA]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2">
        {cashflow.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Tidak ada data transaksi pada bulan ini.
          </Card>
        )}
        {cashflow.map((item, idx) => (
          <motion.div
            key={item.id === 0 ? "saldo-lalu" : `cf-${item.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.02, 0.15) }}
          >
            <Card className="px-4 py-2.5">
              <div className="flex items-center justify-between mb-1 gap-2">
                <p className="text-xs text-slate-400 shrink-0">
                  {formatTanggal(item.tanggal)}
                </p>
                {canInput && item.id !== 0 && (
                  <div className="flex gap-1 shrink-0 print:hidden">
                    <button
                      onClick={() => bukaEdit(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#3D7ABA] hover:bg-sky-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-slate-700 break-words flex-1 min-w-0">
                  {item.keterangan}
                </p>
                <p
                  className={`text-sm font-bold font-mono whitespace-nowrap shrink-0 ${
                    item.tipe === "pemasukan" ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {item.tipe === "pemasukan" ? "+" : "-"}{" "}
                  {formatRupiah(item.nominal)}
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editItem ? "Edit" : "Tambah"}{" "}
              {popupType === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Keterangan</Label>
              <Input
                value={form.keterangan}
                onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Nominal</Label>
              <Input
                type="number"
                value={form.nominal}
                onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Tanggal</Label>
              <Input
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {editItem ? "Update" : "Simpan"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
