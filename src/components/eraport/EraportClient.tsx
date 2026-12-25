"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Search,
  CalendarClock,
  Lock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EraportJadwalState } from "@/lib/eraport";

interface EraportItem {
  id: number;
  nis: string;
  judul: string;
  semester: string;
  tahunAjaran: string;
  fileSize: number | null;
  createdAt: string;
  santri: {
    nis: string;
    namaLengkap: string;
    programStudi: string | null;
  } | null;
}

interface SantriOption {
  nis: string;
  namaLengkap: string;
  programStudi: string | null;
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildJudul(semester: string, tahunAjaran: string) {
  const s = semester.trim();
  const t = tahunAjaran.trim();
  if (!s && !t) return "";
  return `Rapor Semester ${s}${t ? ` ${t}` : ""}`.trim();
}

export default function EraportClient({
  role,
  eraports,
  santris,
  jadwal,
}: {
  role: string;
  eraports: EraportItem[];
  santris: SantriOption[];
  jadwal: EraportJadwalState;
}) {
  const router = useRouter();
  const isAdmin = role === "admin";
  const isStaff = isAdmin || role === "ustadz";

  const currentYear = new Date().getFullYear();
  const tahunAjaranOptions = Array.from({ length: 6 }, (_, i) => {
    const start = currentYear + i;
    return `${start}/${start + 1}`;
  });

  const [showModal, setShowModal] = useState(false);
  const [showJadwalModal, setShowJadwalModal] = useState(false);
  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [santriQuery, setSantriQuery] = useState("");
  const [judulManual, setJudulManual] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [nis, setNis] = useState("");
  const [semester, setSemester] = useState<"Gasal" | "Genap">("Gasal");
  const [tahunAjaran, setTahunAjaran] = useState(tahunAjaranOptions[0]);
  const [judul, setJudul] = useState(`Rapor Semester Gasal ${tahunAjaranOptions[0]}`);
  const [file, setFile] = useState<File | null>(null);

  const [bukaMulai, setBukaMulai] = useState(jadwal.bukaMulai || "");
  const [bukaSelesai, setBukaSelesai] = useState(jadwal.bukaSelesai || "");

  const filteredSantris = santris.filter((s) => {
    if (!santriQuery.trim()) return true;
    const q = santriQuery.toLowerCase();
    return (
      s.namaLengkap.toLowerCase().includes(q) ||
      s.nis.toLowerCase().includes(q)
    );
  });

  const filteredEraports = eraports.filter((item) => {
    if (semesterFilter && item.semester !== semesterFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.nis.toLowerCase().includes(q) ||
      item.judul.toLowerCase().includes(q) ||
      item.tahunAjaran.toLowerCase().includes(q) ||
      (item.santri?.namaLengkap || "").toLowerCase().includes(q)
    );
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Pilih file PDF terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("nis", nis);
      fd.append("judul", judul);
      fd.append("semester", semester);
      fd.append("tahunAjaran", tahunAjaran);
      fd.append("file", file);

      const res = await fetch("/api/eraport", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal mengunggah E-Rapor.");
        return;
      }

      toast.success("E-Rapor berhasil diunggah!");
      setNis("");
      setSemester("Gasal");
      setTahunAjaran(tahunAjaranOptions[0]);
      setJudul(`Rapor Semester Gasal ${tahunAjaranOptions[0]}`);
      setFile(null);
      setJudulManual(false);
      setSantriQuery("");
      setShowModal(false);
      router.refresh();
    } catch {
      toast.error("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJadwalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/eraport/jadwal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bukaMulai, bukaSelesai }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Jadwal tidak valid.");
        return;
      }
      toast.success("Jadwal unduh E-Rapor disimpan!");
      setShowJadwalModal(false);
      router.refresh();
    } catch {
      toast.error("Gagal menyimpan jadwal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTutupAkses = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/eraport/jadwal", { method: "DELETE" });
      if (!res.ok) {
        toast.error("Gagal menutup akses E-Rapor.");
        return;
      }
      toast.success("Akses E-Rapor santri ditutup.");
      setBukaMulai("");
      setBukaSelesai("");
      setShowJadwalModal(false);
      router.refresh();
    } catch {
      toast.error("Gagal menutup akses E-Rapor.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus file E-Rapor ini?")) return;
    try {
      const res = await fetch(`/api/eraport/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Gagal menghapus E-Rapor.");
        return;
      }
      toast.success("E-Rapor berhasil dihapus!");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus E-Rapor.");
    }
  };

  const openJadwalModal = () => {
    setBukaMulai(jadwal.bukaMulai || "");
    setBukaSelesai(jadwal.bukaSelesai || "");
    setShowJadwalModal(true);
  };

  const jadwalBadge =
    jadwal.status === "open"
      ? { label: "Terbuka", cls: "bg-emerald-50 text-emerald-600" }
      : jadwal.status === "upcoming"
      ? { label: "Terjadwal", cls: "bg-sky-50 text-[#3D7ABA]" }
      : jadwal.status === "expired"
      ? { label: "Berakhir", cls: "bg-amber-50 text-amber-600" }
      : { label: "Tertutup", cls: "bg-slate-100 text-slate-600" };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-800 whitespace-nowrap">
          {isStaff ? "E-Rapor Santri" : "E-Rapor Saya"}
        </h2>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-sm hover:opacity-95 transition shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload PDF
          </button>
        )}
      </div>

      {isAdmin && (
        <div className="bg-white rounded-2xl border border-sky-100 shadow-sm px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${jadwalBadge.cls}`}
            >
              {jadwalBadge.label}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openJadwalModal}
                className="inline-flex items-center gap-1 bg-sky-50 text-[#3D7ABA] hover:bg-sky-100 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                Jadwal
              </button>
              {jadwal.bukaMulai && (
                <button
                  type="button"
                  onClick={handleTutupAkses}
                  disabled={submitting}
                  className="text-[11px] font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-xl transition"
                >
                  Tutup
                </button>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {jadwal.bukaMulaiLabel && jadwal.bukaSelesaiLabel
              ? `${jadwal.bukaMulaiLabel} – ${jadwal.bukaSelesaiLabel}`
              : "Belum dijadwalkan"}
          </p>
        </div>
      )}

      {!isStaff && jadwal.isOpen && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-3.5 py-2 text-xs text-emerald-700 flex items-center gap-2">
          <CalendarClock className="w-4 h-4 shrink-0" />
          <span>
            Masa unduh dibuka sampai <strong>{jadwal.bukaSelesaiLabel}</strong>.
          </span>
        </div>
      )}

      {isStaff && (
        <div className="bg-white rounded-2xl border border-sky-100 shadow-sm p-2 flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIS, atau judul..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#3D7ABA]"
            />
          </div>
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#3D7ABA] shrink-0"
          >
            <option value="">Semester</option>
            <option value="Gasal">Gasal</option>
            <option value="Genap">Genap</option>
          </select>
        </div>
      )}

      {!isStaff && !jadwal.isOpen ? (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-800">
            {jadwal.status === "upcoming"
              ? "Akses E-Rapor Belum Dibuka"
              : jadwal.status === "expired"
              ? "Masa Unduh E-Rapor Telah Berakhir"
              : "Akses E-Rapor Sedang Ditutup"}
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            {jadwal.status === "upcoming"
              ? `E-Rapor dapat diunduh mulai ${jadwal.bukaMulaiLabel} sampai ${jadwal.bukaSelesaiLabel}.`
              : jadwal.status === "expired"
              ? `Masa unduh telah berakhir pada ${jadwal.bukaSelesaiLabel}. Hubungi admin jika masih membutuhkan rapor.`
              : "Admin belum membuka jadwal unduh E-Rapor saat ini."}
          </p>
        </div>
      ) : filteredEraports.length === 0 ? (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700">Belum ada E-Rapor</p>
          <p className="text-xs text-slate-400">
            {isAdmin
              ? "Klik tombol Upload PDF untuk mengunggah rapor santri."
              : isStaff
              ? "Belum ada rapor PDF yang diunggah oleh admin."
              : "Rapor PDF Anda belum diunggah oleh admin."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredEraports.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-sky-100 shadow-sm p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#3D7ABA]">
                      {item.semester} • {item.tahunAjaran}
                    </span>
                    {isStaff && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.nis}
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] font-bold text-slate-800 mt-1 truncate">
                    {item.judul}
                  </p>
                  {isStaff && item.santri && (
                    <p className="text-xs text-slate-600 font-medium mt-0.5 truncate">
                      {item.santri.namaLengkap}
                      {item.santri.programStudi
                        ? ` (${item.santri.programStudi})`
                        : ""}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {formatFileSize(item.fileSize)} • {formatDate(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto pt-2 border-t border-slate-100 sm:pt-0 sm:border-t-0 shrink-0">
                <a
                  href={`/api/eraport/${item.id}/download`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh PDF
                </a>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"
                    title="Hapus E-Rapor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL UPLOAD PDF */}
      <Dialog open={showModal && isAdmin} onOpenChange={setShowModal}>
        <DialogContent className="rounded-[28px] border border-sky-100 max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload E-Rapor PDF</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Cari &amp; Pilih Santri
              </label>
              <input
                type="text"
                value={santriQuery}
                onChange={(e) => setSantriQuery(e.target.value)}
                placeholder="Ketik nama atau NIS untuk filter..."
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs mb-1.5"
              />
              <select
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                required
              >
                <option value="">-- Pilih Santri --</option>
                {filteredSantris.map((s) => (
                  <option key={s.nis} value={s.nis}>
                    {s.nis} - {s.namaLengkap}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Semester
                </label>
                <select
                  value={semester}
                  onChange={(e) => {
                    const nextSem = e.target.value as "Gasal" | "Genap";
                    setSemester(nextSem);
                    if (!judulManual) setJudul(buildJudul(nextSem, tahunAjaran));
                  }}
                  className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                >
                  <option value="Gasal">Gasal</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tahun Ajaran
                </label>
                <select
                  value={tahunAjaran}
                  onChange={(e) => {
                    const nextTa = e.target.value;
                    setTahunAjaran(nextTa);
                    if (!judulManual) setJudul(buildJudul(semester, nextTa));
                  }}
                  className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                  required
                >
                  {tahunAjaranOptions.map((ta) => (
                    <option key={ta} value={ta}>
                      {ta}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Judul Rapor
              </label>
              <input
                type="text"
                placeholder="Masukkan judul rapor"
                value={judul}
                onChange={(e) => {
                  setJudulManual(e.target.value.trim() !== "");
                  setJudul(e.target.value);
                }}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                File PDF (Maks. 10MB)
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full border border-slate-200 rounded-2xl px-3 py-2 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#3D7ABA]"
                required
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 shrink-0"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-xs font-semibold shadow-md disabled:opacity-60 shrink-0"
              >
                {submitting ? "Mengunggah..." : "Simpan"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL JADWAL */}
      <Dialog open={showJadwalModal && isAdmin} onOpenChange={setShowJadwalModal}>
        <DialogContent className="rounded-[28px] border border-sky-100 max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Jadwal Unduh E-Rapor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleJadwalSubmit} className="space-y-3">
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mulai Dibuka
              </label>
              <input
                type="datetime-local"
                value={bukaMulai}
                onChange={(e) => setBukaMulai(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                required
              />
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Batas Ditutup
              </label>
              <input
                type="datetime-local"
                value={bukaSelesai}
                onChange={(e) => setBukaSelesai(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                required
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowJadwalModal(false)}
                className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 shrink-0"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-xs font-semibold shadow-md disabled:opacity-60 shrink-0"
              >
                {submitting ? "Menyimpan..." : "Simpan"}
              </button>
            </div>

            {jadwal.bukaMulai && (
              <button
                type="button"
                onClick={handleTutupAkses}
                disabled={submitting}
                className="w-full border border-red-200 text-red-500 hover:bg-red-50 py-2 rounded-2xl text-xs font-semibold transition"
              >
                Tutup Akses Sekarang
              </button>
            )}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
