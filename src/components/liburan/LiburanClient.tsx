"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, Plus, Search, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LiburanItem {
  id: number;
  nis: string;
  namaLiburan: string;
  tanggalPulang: string;
  tanggalKembali: string | null;
  penjemput: string | null;
  keterangan: string | null;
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

function formatTanggal(tgl: string | null) {
  if (!tgl) return "-";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(tgl);
  if (!match) return tgl;
  const [, y, m, d] = match;
  const dt = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(dt.getTime())) return tgl;
  return dt.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildNamaLiburan(sem: string, ta: string) {
  return `Libur Semester ${sem} ${ta}`;
}

export default function LiburanClient({
  role,
  liburans,
  santris,
}: {
  role: string;
  liburans: LiburanItem[];
  santris: SantriOption[];
}) {
  const router = useRouter();
  const isAdmin = role === "admin";
  const isStaff = isAdmin || role === "ustadz";
  const canEdit = isAdmin || role === "santri";

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
  const currentYear = now.getFullYear();
  const tahunAjaranOptions = Array.from({ length: 6 }, (_, i) => {
    const start = currentYear + i;
    return `${start}/${start + 1}`;
  });

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [santriQuery, setSantriQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [nis, setNis] = useState("");
  const [semester, setSemester] = useState<"Gasal" | "Genap">("Gasal");
  const [tahunAjaran, setTahunAjaran] = useState(tahunAjaranOptions[0]);
  const [namaLiburan, setNamaLiburan] = useState(
    buildNamaLiburan("Gasal", tahunAjaranOptions[0])
  );
  const [tanggalPulang, setTanggalPulang] = useState(todayStr);
  const [tanggalKembali, setTanggalKembali] = useState("");
  const [penjemput, setPenjemput] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const filteredSantris = santris.filter((s) => {
    if (!santriQuery.trim()) return true;
    const q = santriQuery.toLowerCase();
    return (
      s.namaLengkap.toLowerCase().includes(q) ||
      s.nis.toLowerCase().includes(q)
    );
  });

  const filteredLiburans = liburans.filter((item) => {
    const sudahKembali =
      Boolean(item.tanggalKembali) && item.tanggalKembali! <= todayStr;
    if (statusFilter === "belum" && sudahKembali) return false;
    if (statusFilter === "sudah" && !sudahKembali) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.nis.toLowerCase().includes(q) ||
      item.namaLiburan.toLowerCase().includes(q) ||
      (item.penjemput || "").toLowerCase().includes(q) ||
      (item.santri?.namaLengkap || "").toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditId(null);
    setNis("");
    setSemester("Gasal");
    setTahunAjaran(tahunAjaranOptions[0]);
    setNamaLiburan(buildNamaLiburan("Gasal", tahunAjaranOptions[0]));
    setTanggalPulang(todayStr);
    setTanggalKembali("");
    setPenjemput("");
    setKeterangan("");
    setSantriQuery("");
    setShowModal(true);
  };

  const openEdit = (item: LiburanItem) => {
    setEditId(item.id);
    const match = /^Libur Semester (Gasal|Genap) (\d{4}\/\d{4})$/.exec(
      item.namaLiburan || ""
    );
    const parsedSem = (match ? match[1] : "Gasal") as "Gasal" | "Genap";
    const parsedTa = match ? match[2] : tahunAjaranOptions[0];
    setSemester(parsedSem);
    setTahunAjaran(parsedTa);
    setNis(item.nis);
    setNamaLiburan(
      match ? item.namaLiburan : buildNamaLiburan(parsedSem, parsedTa)
    );
    setTanggalPulang(item.tanggalPulang || "");
    setTanggalKembali(item.tanggalKembali || "");
    setPenjemput(item.penjemput || "");
    setKeterangan(item.keterangan || "");
    setSantriQuery("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editId ? `/api/liburan/${editId}` : "/api/liburan";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nis: isAdmin ? nis : undefined,
          namaLiburan,
          tanggalPulang,
          tanggalKembali: tanggalKembali || null,
          penjemput: penjemput || null,
          keterangan: keterangan || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan data.");
        return;
      }
      toast.success(
        editId ? "Data liburan diperbarui!" : "Data kepulangan liburan disimpan!"
      );
      setShowModal(false);
      setEditId(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleKembali = async (id: number, action: "kembali" | "batal") => {
    try {
      const res = await fetch(`/api/liburan/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        toast.error("Gagal memperbarui status kembali.");
        return;
      }
      toast.success(
        action === "kembali"
          ? "Tanggal kembali dicatat!"
          : "Status kembali dibatalkan!"
      );
      router.refresh();
    } catch {
      toast.error("Gagal memperbarui status kembali.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus catatan liburan ini?")) return;
    try {
      const res = await fetch(`/api/liburan/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Gagal menghapus data.");
        return;
      }
      toast.success("Data liburan dihapus!");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus data.");
    }
  };

  const selectTahunOptions = tahunAjaranOptions.includes(tahunAjaran)
    ? tahunAjaranOptions
    : [tahunAjaran, ...tahunAjaranOptions];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-800">
          {isStaff ? "Liburan Santri" : "Catatan Liburan"}
        </h2>
        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-md hover:opacity-95 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        )}
      </div>

      {isStaff && (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-3 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama santri, NIS, liburan, atau penjemput..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-2xl focus:outline-none focus:border-[#3D7ABA]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-2xl bg-white focus:outline-none focus:border-[#3D7ABA] shrink-0"
          >
            <option value="">Semua Status</option>
            <option value="belum">Belum Kembali</option>
            <option value="sudah">Sudah Kembali</option>
          </select>
        </div>
      )}

      {filteredLiburans.length === 0 ? (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center mx-auto">
            <CalendarDays className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Belum ada catatan liburan
          </p>
          <p className="text-xs text-slate-400">
            {canEdit
              ? "Klik tombol Tambah untuk mencatat kepulangan liburan."
              : "Belum ada catatan kepulangan liburan santri."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredLiburans.map((item) => {
            const sudahKembali =
              Boolean(item.tanggalKembali) && item.tanggalKembali! <= todayStr;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-sky-100 shadow-sm p-3.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sudahKembali
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {sudahKembali ? "Sudah Kembali" : "Belum Kembali"}
                    </span>
                    {isStaff && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.nis}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800 leading-snug">
                      {item.namaLiburan}
                    </p>
                    {isStaff && item.santri && (
                      <p className="text-xs text-slate-600 font-medium mt-0.5">
                        {item.santri.namaLengkap}
                        {item.santri.programStudi
                          ? ` (${item.santri.programStudi})`
                          : ""}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-2xl px-3 py-2 text-xs text-slate-500 sm:bg-transparent sm:p-0 sm:flex sm:flex-wrap sm:gap-x-4 sm:gap-y-0.5">
                    <div className="sm:flex sm:items-center sm:gap-1">
                      <span className="block text-[10px] text-slate-400 sm:inline sm:text-xs sm:text-slate-500">
                        Pulang<span className="hidden sm:inline">:</span>
                      </span>
                      <strong className="text-slate-700 font-semibold">
                        {formatTanggal(item.tanggalPulang)}
                      </strong>
                    </div>
                    <div className="sm:flex sm:items-center sm:gap-1">
                      <span className="block text-[10px] text-slate-400 sm:inline sm:text-xs sm:text-slate-500">
                        Kembali<span className="hidden sm:inline">:</span>
                      </span>
                      <strong
                        className={`font-semibold ${
                          sudahKembali ? "text-emerald-600" : "text-amber-600"
                        }`}
                      >
                        {sudahKembali
                          ? formatTanggal(item.tanggalKembali)
                          : "Belum diisi"}
                      </strong>
                    </div>
                  </div>

                  {(item.penjemput || item.keterangan) && (
                    <p className="text-[11px] text-slate-400">
                      {item.penjemput ? `Penjemput: ${item.penjemput}` : ""}
                      {item.penjemput && item.keterangan ? " • " : ""}
                      {item.keterangan || ""}
                    </p>
                  )}
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1.5 w-full sm:w-auto pt-2.5 border-t border-slate-100 sm:pt-0 sm:border-t-0 shrink-0">
                    {!sudahKembali ? (
                      <button
                        type="button"
                        onClick={() => handleToggleKembali(item.id, "kembali")}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center px-3.5 py-2 rounded-2xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition"
                      >
                        Sudah Kembali
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleKembali(item.id, "batal")}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold transition"
                      >
                        Batalkan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-2xl bg-sky-50/70 sm:bg-transparent text-slate-600 sm:text-slate-500 hover:bg-sky-50 hover:text-[#3D7ABA] transition"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-2xl bg-red-50/70 sm:bg-transparent text-red-500 hover:bg-red-50 transition"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT */}
      <Dialog open={showModal && canEdit} onOpenChange={setShowModal}>
        <DialogContent className="rounded-[28px] border border-sky-100 max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editId ? "Edit Catatan Liburan" : "Catat Kepulangan Liburan"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {isAdmin && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Santri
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
            )}

            <div className="space-y-1.5">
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
                      setNamaLiburan(buildNamaLiburan(nextSem, tahunAjaran));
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
                      setNamaLiburan(buildNamaLiburan(semester, nextTa));
                    }}
                    className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                  >
                    {selectTahunOptions.map((ta) => (
                      <option key={ta} value={ta}>
                        {ta}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-[#3D7ABA] font-medium px-1">
                Periode: {namaLiburan}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tanggal Pulang
                </label>
                <input
                  type="date"
                  value={tanggalPulang}
                  onChange={(e) => setTanggalPulang(e.target.value)}
                  className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                  required
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tanggal Kembali
                </label>
                <input
                  type="date"
                  value={tanggalKembali}
                  onChange={(e) => setTanggalKembali(e.target.value)}
                  className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Penjemput (Opsional)
              </label>
              <input
                type="text"
                placeholder="Masukkan nama penjemput"
                value={penjemput}
                onChange={(e) => setPenjemput(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Keterangan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Masukkan catatan tambahan"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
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
                {submitting ? "Menyimpan..." : editId ? "Update" : "Simpan"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
