"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, ChevronLeft, ChevronRight, Pencil, History } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SURAT_PER_JUZ } from "@/lib/tahfidz";
import { formatJakartaDate } from "@/lib/utils";

interface RekapItem {
  nis: string;
  nama: string;
  juzTerakhir: number;
  progress: number;
  setoranTerakhir: {
    id: number;
    juz: number;
    suratId: number;
    surat: string;
    sampaiAyat: number;
    tanggal: string;
    penyimakNis: string;
    penyimak: string;
    keterangan: string;
  } | null;
}

interface DetailRiwayatItem {
  id: number;
  juz: number;
  suratId: number;
  surat: string;
  sampaiAyat: number;
  tanggal: string;
  keterangan: string;
  penyimakNis: string;
  penyimak: string;
}

interface BulananItem {
  nis: string;
  nama: string;
  totalSetoran: number;
  tanggalSetoran: string[];
}

export default function TahfidzClient({
  canInput,
  isSantriBiasa,
  santris,
  penyimak,
  rekap,
  rekapBulanan,
  bulan,
  tahun,
}: {
  canInput: boolean;
  isSantriBiasa: boolean;
  santris: { nis: string; namaLengkap: string }[];
  penyimak: { nis: string; namaLengkap: string }[];
  rekap: RekapItem[];
  rekapBulanan: BulananItem[];
  bulan: number;
  tahun: number;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"riwayat" | "rekap">("riwayat");
  const [search, setSearch] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTitle, setDetailTitle] = useState("");
  const [detailNis, setDetailNis] = useState("");
  const [detailRiwayat, setDetailRiwayat] = useState<DetailRiwayatItem[]>([]);
  const [form, setForm] = useState({
    nis: "",
    juz: "1",
    surat: "1",
    sampaiAyat: "",
    tanggal: formatJakartaDate(),
    keterangan: "lanjut",
    penyimak: "",
  });

  const suratList = SURAT_PER_JUZ[Number(form.juz)] || [];

  const handleJuzChange = (juz: string) => {
    const list = SURAT_PER_JUZ[Number(juz)] || [];
    setForm((prev) => ({
      ...prev,
      juz,
      surat: list[0] ? String(list[0].id) : "",
    }));
  };

  const formatTanggal = (tgl: string) => {
    const d = new Date(`${tgl}T12:00:00`);
    if (Number.isNaN(d.getTime())) return tgl;
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const filtered = rekap.filter(
    (r) =>
      r.nama.toLowerCase().includes(search.toLowerCase()) ||
      r.nis.toLowerCase().includes(search.toLowerCase())
  );

  const filteredBulanan = rekapBulanan.filter(
    (r) =>
      r.nama.toLowerCase().includes(search.toLowerCase()) ||
      r.nis.toLowerCase().includes(search.toLowerCase())
  );

  const bukaTambah = () => {
    setEditId(null);
    setForm({
      nis: "",
      juz: "1",
      surat: "1",
      sampaiAyat: "",
      tanggal: formatJakartaDate(),
      keterangan: "lanjut",
      penyimak: "",
    });
    setShowPopup(true);
  };

  const bukaEdit = (
    nis: string,
    item: {
      id: number;
      juz: number;
      suratId: number;
      sampaiAyat: number;
      tanggal: string;
      keterangan: string;
      penyimakNis: string;
    }
  ) => {
    setEditId(item.id);
    setForm({
      nis,
      juz: String(item.juz),
      surat: String(item.suratId),
      sampaiAyat: String(item.sampaiAyat),
      tanggal: item.tanggal,
      keterangan: item.keterangan,
      penyimak: item.penyimakNis,
    });
    setShowPopup(true);
  };

  const bukaDetail = async (nis: string, nama: string) => {
    setDetailTitle(`${nama} (${nis})`);
    setDetailNis(nis);
    setDetailRiwayat([]);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/tahfidz/detail/${encodeURIComponent(nis)}`);
      const json = await res.json();
      if (res.ok) {
        setDetailRiwayat(json.riwayat || []);
      } else {
        toast.error(json.message || "Gagal memuat riwayat.");
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editId ? `/api/tahfidz/${editId}` : "/api/tahfidz";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(
          editId ? "Setoran tahfidz diperbarui!" : "Setoran tahfidz dicatat!"
        );
        setShowPopup(false);
        setEditId(null);
        router.refresh();
        if (detailOpen && detailNis) {
          bukaDetail(detailNis, detailTitle.split(" (")[0]);
        }
      } else {
        toast.error(json.message || "Gagal menyimpan setoran.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const changeMonth = (delta: number) => {
    let b = bulan + delta;
    let t = tahun;
    if (b < 1) {
      b = 12;
      t--;
    } else if (b > 12) {
      b = 1;
      t++;
    }
    router.push(`/tahfidz?bulan=${b}&tahun=${t}`);
  };

  const renderKalender = (tanggalSetoran: string[]) => {
    const firstDay = new Date(tahun, bulan - 1, 1);
    const lastDay = new Date(tahun, bulan, 0);
    const totalDays = lastDay.getDate();
    const startOffset = firstDay.getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let d = 1; d <= totalDays; d++) days.push(d);

    return (
      <div className="grid grid-cols-7 gap-0.5 mt-2">
        {["M", "S", "S", "R", "K", "J", "S"].map((h, i) => (
          <div
            key={i}
            className="text-center text-[9px] text-slate-400 font-medium"
          >
            {h}
          </div>
        ))}
        {days.map((day, i) => {
          if (!day) return <div key={i} />;
          const tglStr = `${tahun}-${String(bulan).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSetoran = tanggalSetoran.includes(tglStr);
          return (
            <div
              key={i}
              className={`h-7 rounded-md flex items-center justify-center text-[10px] font-medium ${
                isSetoran
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Program Tahfidz</h2>
        {canInput && (
          <Button
            size="icon"
            onClick={bukaTambah}
            className="shrink-0"
            aria-label="Input Setoran"
            title="Input Setoran"
          >
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab("riwayat")}
          className={`py-2 rounded-full text-xs font-semibold transition ${
            activeTab === "riwayat"
              ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
              : "bg-white text-slate-500"
          }`}
        >
          Riwayat
        </button>
        <button
          onClick={() => setActiveTab("rekap")}
          className={`py-2 rounded-full text-xs font-semibold transition ${
            activeTab === "rekap"
              ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
              : "bg-white text-slate-500"
          }`}
        >
          Rekap Bulanan
        </button>
      </div>

      {!isSantriBiasa && (
        <Input
          placeholder="Cari nama atau NIS..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      {activeTab === "riwayat" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.length === 0 && (
            <p className="text-center text-slate-400 py-10 md:col-span-2">
              Tidak ada data
            </p>
          )}
          {filtered.map((r) => (
            <Card key={r.nis} className="p-4">
              <div className="flex items-start justify-between mb-2 gap-2">
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                    {r.nama?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm break-words">{r.nama}</p>
                    <p className="text-xs text-slate-400">{r.nis}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-emerald-600">
                    Juz {r.juzTerakhir}/30
                  </p>
                  <p className="text-[10px] text-slate-400">{r.progress}%</p>
                </div>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${r.progress}%` }}
                />
              </div>
              {r.setoranTerakhir && (
                <div className="space-y-1 mb-2">
                  <div className="flex justify-between">
                    <span className="text-[11px] text-slate-400">Surat</span>
                    <span className="text-[11px] font-medium text-slate-600 text-right ml-4">
                      {r.setoranTerakhir.surat}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px] text-slate-400">Sampai Ayat</span>
                    <span className="text-[11px] font-medium text-slate-600 text-right ml-4">
                      {r.setoranTerakhir.sampaiAyat}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px] text-slate-400">Penyimak</span>
                    <span className="text-[11px] font-medium text-slate-600 text-right ml-4">
                      {r.setoranTerakhir.penyimak}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px] text-slate-400">Tanggal</span>
                    <span className="text-[11px] font-medium text-slate-600 text-right ml-4">
                      {formatTanggal(r.setoranTerakhir.tanggal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[11px] text-slate-400">Keterangan</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        r.setoranTerakhir.keterangan === "lanjut"
                          ? "text-emerald-600"
                          : "text-red-500"
                      }`}
                    >
                      {r.setoranTerakhir.keterangan === "lanjut" ? "Ziyadah" : "Muraja'ah"}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => bukaDetail(r.nis, r.nama)}
                  className="text-xs font-semibold text-[#3D7ABA] hover:underline flex items-center gap-1"
                >
                  <History className="w-3.5 h-3.5" />
                  Riwayat
                </button>
                {canInput && r.setoranTerakhir && (
                  <button
                    type="button"
                    onClick={() => bukaEdit(r.nis, r.setoranTerakhir!)}
                    className="text-xs font-semibold text-amber-600 hover:underline flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <button
              onClick={() => changeMonth(-1)}
              className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="text-sm font-bold text-slate-700">
              {new Date(tahun, bulan - 1).toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <button
              onClick={() => changeMonth(1)}
              className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBulanan.length === 0 && (
              <p className="text-center text-slate-400 py-10 md:col-span-2">
                Tidak ada data
              </p>
            )}
            {filteredBulanan.map((r) => (
              <Card key={r.nis} className="p-4">
                <div className="flex items-start justify-between mb-2 gap-2">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {r.nama?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm break-words">{r.nama}</p>
                      <p className="text-xs text-slate-400">{r.nis}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-emerald-50 text-emerald-600 shrink-0">
                    {r.totalSetoran}x Setoran
                  </span>
                </div>

                {renderKalender(r.tanggalSetoran)}
              </Card>
            ))}
          </div>
        </>
      )}

      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editId ? "Edit Setoran Tahfidz" : "Input Setoran Tahfidz"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <select
              value={form.nis}
              onChange={(e) => setForm({ ...form, nis: e.target.value })}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none disabled:bg-slate-100"
              disabled={!!editId}
              required
            >
              <option value="">Pilih Santri</option>
              {santris.map((s) => (
                <option key={s.nis} value={s.nis}>
                  {s.namaLengkap} ({s.nis})
                </option>
              ))}
            </select>

            <select
              value={form.juz}
              onChange={(e) => handleJuzChange(e.target.value)}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none"
              required
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  Juz {j}
                </option>
              ))}
            </select>

            <select
              value={form.surat}
              onChange={(e) => setForm({ ...form, surat: e.target.value })}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none"
              required
            >
              <option value="">Pilih Surat</option>
              {suratList.map((s) => (
                <option key={`surat-${s.id}`} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </select>

            <Input
              type="number"
              placeholder="Sampai Ayat"
              value={form.sampaiAyat}
              onChange={(e) => setForm({ ...form, sampaiAyat: e.target.value })}
              required
            />

            <Input
              type="date"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              required
            />

            <select
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none"
              required
            >
              <option value="lanjut">Ziyadah</option>
              <option value="ulang">Muraja&apos;ah</option>
            </select>

            <select
              value={form.penyimak}
              onChange={(e) => setForm({ ...form, penyimak: e.target.value })}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none"
              required
            >
              <option value="">Pilih Penyimak</option>
              {(penyimak.length > 0 ? penyimak : santris).map((p) => (
                <option key={p.nis} value={p.nis}>
                  {p.namaLengkap} ({p.nis})
                </option>
              ))}
            </select>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPopup(false)}
                className="flex-1"
              >
                Batal
              </Button>
              <Button type="submit" className="flex-1" disabled={submitting}>
                {editId ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Riwayat Tahfidz — {detailTitle}</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Memuat riwayat...
            </p>
          ) : detailRiwayat.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Belum ada riwayat setoran.
            </p>
          ) : (
            <div className="space-y-2">
              {detailRiwayat.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      Juz {item.juz} • {item.surat} (Ayat {item.sampaiAyat})
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatTanggal(item.tanggal)} • Penyimak: {item.penyimak}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-semibold mt-1 ${
                        item.keterangan === "lanjut"
                          ? "text-emerald-600"
                          : "text-red-500"
                      }`}
                    >
                      {item.keterangan === "lanjut" ? "Ziyadah" : "Muraja'ah"}
                    </span>
                  </div>
                  {canInput && (
                    <button
                      type="button"
                      onClick={() => bukaEdit(detailNis, item)}
                      className="text-xs font-semibold text-amber-600 hover:underline shrink-0 flex items-center gap-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
