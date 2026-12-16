"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, Trash2, Check, CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HaidAktifItem {
  id: number;
  nis: string;
  nama: string;
  kamar: string | null;
  tglMulai: string;
  hariKe: number;
  isIstihadhah: boolean;
  catatan: string | null;
}

interface HaidRiwayatItem {
  id: number;
  nis: string;
  nama: string;
  tglMulai: string;
  tglSelesai: string | null;
  durasiHari: number | null;
  status: string;
  catatan: string | null;
}

interface SantriPutriItem {
  id: number;
  nis: string;
  namaLengkap: string;
  kamar: string | null;
}

interface ActiveSelf {
  id: number;
  tglMulai: string;
  hariKe: number;
  isIstihadhah: boolean;
}

function nowLocalDateTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatTanggal(dt: string | null) {
  if (!dt) return "-";
  return new Date(dt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTglSingkat(dt: string | null) {
  if (!dt) return "-";
  return new Date(dt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-400 shrink-0">{label}</span>
      <span className="font-medium text-slate-600 text-right ml-4 break-words">
        {value || "-"}
      </span>
    </div>
  );
}

export default function HaidClient({
  isAdmin,
  haidAktif,
  riwayat,
  santriPutriList,
  activeSelf,
  masaSuciHari,
}: {
  isAdmin: boolean;
  haidAktif: HaidAktifItem[];
  riwayat: HaidRiwayatItem[];
  santriPutriList: SantriPutriItem[];
  activeSelf: ActiveSelf | null;
  masaSuciHari: number | null;
}) {
  const router = useRouter();
  const [adminTab, setAdminTab] = useState<"aktif" | "riwayat">("aktif");
  const [searchQuery, setSearchQuery] = useState("");

  const [showMulaiModal, setShowMulaiModal] = useState(false);
  const [showSelesaiModal, setShowSelesaiModal] = useState(false);
  const [targetRecord, setTargetRecord] = useState<{ id: number; tglMulai: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const [formMulai, setFormMulai] = useState({
    santriId: "",
    tglMulai: nowLocalDateTime(),
    warnaDarah: "Merah",
    catatan: "",
  });

  const [formSelesai, setFormSelesai] = useState({
    tglSelesai: nowLocalDateTime(),
  });

  const openMulaiModal = (santriId = "") => {
    setFormMulai({
      santriId,
      tglMulai: nowLocalDateTime(),
      warnaDarah: "Merah",
      catatan: "",
    });
    setShowMulaiModal(true);
  };

  const openSelesaiModal = (record: { id: number; tglMulai: string }) => {
    setTargetRecord(record);
    setFormSelesai({ tglSelesai: nowLocalDateTime() });
    setShowSelesaiModal(true);
  };

  const handleMulai = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/haid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          santriId: isAdmin ? Number(formMulai.santriId) : undefined,
          tglMulai: formMulai.tglMulai,
          warnaDarah: formMulai.warnaDarah || null,
          catatan: formMulai.catatan || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan.");
        return;
      }
      toast.success("Catatan mulai haid berhasil disimpan.");
      setShowMulaiModal(false);
      router.refresh();
    } catch {
      toast.error("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelesai = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRecord) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/haid/${targetRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tglSelesai: formSelesai.tglSelesai }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan.");
        return;
      }
      toast.success("Catatan selesai haid disimpan. Alhamdulillah!");
      setShowSelesaiModal(false);
      setTargetRecord(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleHapus = async (id: number) => {
    if (!confirm("Hapus catatan haid ini?")) return;
    try {
      const res = await fetch(`/api/haid/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        toast.error(json.message || "Gagal menghapus.");
        return;
      }
      toast.success("Catatan berhasil dihapus.");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus.");
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredHaidAktif = haidAktif.filter(
    (item) =>
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.nis.toLowerCase().includes(q) ||
      (item.kamar || "").toLowerCase().includes(q)
  );

  const filteredRiwayat = riwayat.filter(
    (item) =>
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.nis.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-800">Buku Haid</h2>
        {isAdmin && (
          <Button
            type="button"
            size="icon"
            onClick={() => openMulaiModal()}
            className="shrink-0"
            aria-label="Input Haid"
            title="Input Haid"
          >
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>

      {!isAdmin ? (
        <>
          {activeSelf ? (
            <div className="rounded-[30px] border border-sky-100 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  Sedang Berhalangan
                </span>
                <span className="text-[11px] text-slate-400">
                  Mulai: {formatTanggal(activeSelf.tglMulai)}
                </span>
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Durasi Haid Berjalan</p>
                <p className="text-2xl font-extrabold text-slate-800 tracking-tight mt-0.5">
                  Hari ke-{activeSelf.hariKe}
                </p>
              </div>

              {activeSelf.isIstihadhah ? (
                <div className="rounded-2xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-800 space-y-1">
                  <p className="font-bold">⚠️ Peringatan Fiqih: Istihadhah</p>
                  <p className="text-[11px] leading-relaxed">
                    Darah telah melampaui 15 hari (batas maksimal haid Madzhab
                    Syafi&apos;i). Wajib mandi besar dan kembali sholat.
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Maksimal haid adalah 15 hari 15 malam. Segera mandi wajib
                  begitu darah berhenti.
                </p>
              )}

              <button
                type="button"
                onClick={() => openSelesaiModal(activeSelf)}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white font-semibold text-sm shadow-lg active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                Sudah Suci (Catat Mandi Wajib)
              </button>
            </div>
          ) : (
            <div className="rounded-[30px] border border-sky-100 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Masa Suci
                </span>
                {masaSuciHari !== null && (
                  <span className="text-[11px] text-slate-400">
                    Suci sejak {masaSuciHari} hari lalu
                  </span>
                )}
              </div>

              <div>
                <p className="text-[11px] text-slate-400">Status Ibadah</p>
                <p className="text-xl font-extrabold text-slate-800 tracking-tight mt-0.5">
                  Wajib Sholat &amp; Puasa
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Masa suci minimal antara dua haid adalah 15 hari.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openMulaiModal()}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-semibold text-sm shadow-lg active:scale-95 transition flex items-center justify-center gap-2"
              >
                Input Haid
              </button>
            </div>
          )}

          {/* Ringkasan Fiqih */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                Minimal Haid
              </p>
              <p className="text-sm font-bold text-slate-700 mt-0.5">24 Jam</p>
              <p className="text-[10px] text-slate-400 mt-0.5">1 hari 1 malam</p>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                Maksimal Haid
              </p>
              <p className="text-sm font-bold text-rose-600 mt-0.5">15 Hari</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                15 hari 15 malam
              </p>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                Minimal Suci
              </p>
              <p className="text-sm font-bold text-emerald-600 mt-0.5">
                15 Hari
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Antar dua haid</p>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                Lebih 15 Hari
              </p>
              <p className="text-sm font-bold text-amber-600 mt-0.5">
                Istihadhah
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Wajib mandi &amp; sholat
              </p>
            </div>
          </div>

          {/* Riwayat Siklus Saya */}
          <div className="rounded-[30px] border border-sky-100 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800">
                Riwayat Siklus Saya
              </h3>
              <span className="text-xs text-slate-400">
                {riwayat.length} Catatan
              </span>
            </div>

            {riwayat.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <CalendarHeart className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-400 font-semibold">
                  Belum ada riwayat catatan haid
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {riwayat.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-sky-100 p-4 flex items-start justify-between gap-3 hover:shadow-sm transition"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            item.status === "istihadhah"
                              ? "bg-amber-50 text-amber-600 border border-amber-100"
                              : item.tglSelesai
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-rose-50 text-rose-600 border border-rose-100"
                          }`}
                        >
                          {item.status === "istihadhah"
                            ? "Istihadhah"
                            : item.tglSelesai
                            ? "Selesai (Suci)"
                            : "Sedang Berlangsung"}
                        </span>
                        {item.durasiHari !== null && (
                          <span className="text-xs font-bold text-slate-700">
                            {item.durasiHari} Hari
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-500 space-y-0.5">
                        <Row label="Mulai" value={formatTglSingkat(item.tglMulai)} />
                        <Row
                          label="Selesai"
                          value={
                            item.tglSelesai
                              ? formatTglSingkat(item.tglSelesai)
                              : "Sekarang"
                          }
                        />
                        {item.catatan && (
                          <Row label="Catatan" value={item.catatan} />
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleHapus(item.id)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition shrink-0"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              type="button"
              onClick={() => setAdminTab("aktif")}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                adminTab === "aktif"
                  ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-lg"
                  : "bg-white border border-slate-200 text-slate-500"
              }`}
            >
              Sedang Haid ({haidAktif.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab("riwayat")}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                adminTab === "riwayat"
                  ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-lg"
                  : "bg-white border border-slate-200 text-slate-500"
              }`}
            >
              Semua Riwayat
            </button>
          </div>

          <div className="mb-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama atau NIS santri..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 bg-white rounded-2xl text-sm outline-none focus:border-[#20B5E8]"
              />
            </div>
          </div>

          {adminTab === "aktif" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredHaidAktif.length === 0 && (
                <p className="text-center text-slate-400 py-10 md:col-span-2">
                  {searchQuery
                    ? "Tidak ada santri haid yang sesuai pencarian"
                    : "Tidak ada yang haid hari ini"}
                </p>
              )}
              {filteredHaidAktif.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[30px] border border-sky-100 bg-white p-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {item.nama.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm break-words">
                          {item.nama}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.nis} • {item.kamar || "-"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold shrink-0 ${
                        item.isIstihadhah
                          ? "bg-amber-50 text-amber-600"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      Hari ke-{item.hariKe}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 space-y-0.5 mb-3">
                    <Row label="Mulai" value={formatTanggal(item.tglMulai)} />
                    {item.catatan && (
                      <Row label="Catatan" value={item.catatan} />
                    )}
                  </div>

                  {item.isIstihadhah && (
                    <div className="text-[10px] text-amber-700 font-semibold bg-amber-50 p-2 rounded-xl mb-3">
                      ⚠️ Lewat 15 hari (Istihadhah). Santri wajib mandi &amp;
                      sholat.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => openSelesaiModal(item)}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white text-xs font-semibold shadow-lg flex items-center justify-center gap-1.5 transition"
                  >
                    Sudah Suci
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredRiwayat.length === 0 && (
                <p className="text-center text-slate-400 py-10 md:col-span-2">
                  Tidak ada data riwayat
                </p>
              )}
              {filteredRiwayat.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[30px] border border-sky-100 bg-white p-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {item.nama.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm break-words">
                          {item.nama}
                        </p>
                        <p className="text-xs text-slate-400">{item.nis}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold shrink-0 ${
                        item.status === "istihadhah"
                          ? "bg-amber-50 text-amber-600"
                          : item.tglSelesai
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {item.status === "istihadhah"
                        ? "Istihadhah"
                        : item.tglSelesai
                        ? "Selesai"
                        : "Berlangsung"}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 space-y-0.5 mb-3">
                    <Row label="Mulai" value={formatTglSingkat(item.tglMulai)} />
                    <Row
                      label="Selesai"
                      value={
                        item.tglSelesai
                          ? formatTglSingkat(item.tglSelesai)
                          : "-"
                      }
                    />
                    <Row
                      label="Durasi"
                      value={
                        item.durasiHari !== null
                          ? `${item.durasiHari} Hari`
                          : "Berjalan"
                      }
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleHapus(item.id)}
                      className="w-full py-1.5 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus Catatan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* MODAL: MULAI HAID */}
      <Dialog open={showMulaiModal} onOpenChange={setShowMulaiModal}>
        <DialogContent className="rounded-[30px] border border-sky-100 max-w-md">
          <DialogHeader>
            <DialogTitle>Catat Mulai Haid</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleMulai} className="space-y-3">
            {isAdmin && (
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Pilih Santri
                </label>
                <select
                  value={formMulai.santriId}
                  onChange={(e) =>
                    setFormMulai({ ...formMulai, santriId: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-sm bg-white outline-none"
                  required
                >
                  <option value="">Pilih Santri</option>
                  {santriPutriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.namaLengkap} ({s.nis})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="min-w-0">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Tanggal &amp; Jam Mulai
              </label>
              <input
                type="datetime-local"
                value={formMulai.tglMulai}
                onChange={(e) =>
                  setFormMulai({ ...formMulai, tglMulai: e.target.value })
                }
                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-sm outline-none"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Warna Darah (Opsional)
              </label>
              <select
                value={formMulai.warnaDarah}
                onChange={(e) =>
                  setFormMulai({ ...formMulai, warnaDarah: e.target.value })
                }
                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-sm bg-white outline-none"
              >
                <option value="Hitam">Hitam (Kuat)</option>
                <option value="Merah">Merah</option>
                <option value="Merah Muda">Merah Muda</option>
                <option value="Cokelat">Cokelat</option>
                <option value="Kuning/Keruh">Kuning / Keruh</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Masukkan catatan kondisi (opsional)"
                value={formMulai.catatan}
                onChange={(e) =>
                  setFormMulai({ ...formMulai, catatan: e.target.value })
                }
                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMulaiModal(false)}
                className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-sm shrink-0"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-sm font-semibold shrink-0 disabled:opacity-60"
              >
                Simpan
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL: SELESAI HAID */}
      <Dialog open={showSelesaiModal} onOpenChange={setShowSelesaiModal}>
        <DialogContent className="rounded-[30px] border border-sky-100 max-w-md">
          <DialogHeader>
            <DialogTitle>Konfirmasi Suci</DialogTitle>
          </DialogHeader>
          {targetRecord && (
            <form onSubmit={handleSelesai} className="space-y-3">
              <div className="p-3 bg-sky-50 rounded-2xl border border-sky-100 text-xs text-slate-700 space-y-1 text-center">
                <p className="font-bold text-[#3D7ABA]">
                  Mulai Haid {formatTanggal(targetRecord.tglMulai)}
                </p>
                <p className="text-[11px] text-slate-500">
                  Pastikan darah telah benar-benar berhenti sebelum mandi besar.
                </p>
              </div>

              <div className="min-w-0">
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Tanggal &amp; Jam Selesai
                </label>
                <input
                  type="datetime-local"
                  value={formSelesai.tglSelesai}
                  onChange={(e) =>
                    setFormSelesai({ tglSelesai: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-sm outline-none"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSelesaiModal(false)}
                  className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-sm shrink-0"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-sm font-semibold shrink-0 disabled:opacity-60"
                >
                  Simpan
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
