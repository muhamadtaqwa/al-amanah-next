"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Search, Tags, Zap, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/utils";

export interface PembayaranItem {
  id: number;
  nis: string;
  jenis: string;
  namaPembayaran: string;
  nominal: number;
  statusVerifikasi: string;
  bukti: string | null;
  tglJatuhTempo: string | null;
  santri: { nis: string; namaLengkap: string };
  totalDibayar: number;
  sisa: number;
  status: string;
}

export default function PembayaranClient({
  initialPembayaran,
  santris,
  initialJenis,
}: {
  initialPembayaran: PembayaranItem[];
  santris: { nis: string; namaLengkap: string }[];
  initialJenis: { id: number; nama: string }[];
}) {
  const [list, setList] = useState<PembayaranItem[]>(initialPembayaran);
  const [jenisList, setJenisList] = useState(initialJenis);
  const [filterJenis, setFilterJenis] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [showKategori, setShowKategori] = useState(false);
  const [showBukti, setShowBukti] = useState<string | null>(null);
  const [verifikasiTarget, setVerifikasiTarget] = useState<PembayaranItem | null>(null);
  const [verifikasiNominal, setVerifikasiNominal] = useState("");

  const [editItem, setEditItem] = useState<PembayaranItem | null>(null);
  const [showCicilanId, setShowCicilanId] = useState<number | null>(null);
  const [nominalCicilan, setNominalCicilan] = useState("");
  const [cicilanError, setCicilanError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [newKategori, setNewKategori] = useState("");

  const [form, setForm] = useState({
    nis: "",
    jenis: initialJenis[0]?.nama || "SPP",
    namaPembayaran: "",
    nominal: "",
    tglJatuhTempo: "",
  });

  const [genForm, setGenForm] = useState({
    jenis: initialJenis[0]?.nama || "SPP",
    semester: "Semester Gasal",
    bulan: "Januari",
    tahun: String(new Date().getFullYear()),
    namaPembayaran: "",
    nominal: "",
    target: "semua",
    kecualikan: "",
    tglJatuhTempo: "",
  });

  const fetchList = async (j = filterJenis, st = filterStatus, q = search) => {
    const params = new URLSearchParams();
    if (j) params.set("jenis", j);
    if (st) params.set("status", st);
    if (q) params.set("search", q);
    const res = await fetch(`/api/pembayaran?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setList(json.pembayaran);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editItem ? `/api/pembayaran/${editItem.id}` : "/api/pembayaran";
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan.");
        return;
      }
      toast.success(editItem ? "Tagihan diupdate!" : "Tagihan dibuat!");
      setShowModal(false);
      setEditItem(null);
      await fetchList();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/pembayaran/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(genForm),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal generate.");
        return;
      }
      toast.success(`${json.count} tagihan berhasil digenerate!`);
      setShowGenerate(false);
      await fetchList();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCicilan = async (p: PembayaranItem) => {
    const val = Number(nominalCicilan);
    if (!nominalCicilan || val <= 0) {
      setCicilanError("Masukkan nominal yang valid.");
      return;
    }
    if (val > p.sisa) {
      setCicilanError("Nominal melebihi sisa tagihan.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/pembayaran/${p.id}/cicilan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nominal: val }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCicilanError(json.message || "Gagal.");
        return;
      }
      toast.success(json.isLunas ? "Tagihan dilunasi!" : "Cicilan berhasil!");
      setShowCicilanId(null);
      setNominalCicilan("");
      await fetchList();
    } finally {
      setSubmitting(false);
    }
  };

  const handleLunasi = async (p: PembayaranItem) => {
    const sisa = p.sisa || p.nominal;
    if (!confirm(`Lunasi tagihan ini? (${formatRupiah(sisa)})`)) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/pembayaran/${p.id}/cicilan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nominal: sisa }),
      });
      if (res.ok) {
        toast.success("Tagihan dilunasi!");
        await fetchList();
      } else {
        toast.error("Gagal melunasi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifikasi = async (statusVerifikasi: "lunas" | "ditolak") => {
    if (!verifikasiTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/pembayaran/${verifikasiTarget.id}/verifikasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusVerifikasi,
          nominalDibayar:
            statusVerifikasi === "lunas"
              ? Number(verifikasiNominal || verifikasiTarget.sisa || verifikasiTarget.nominal)
              : undefined,
        }),
      });
      if (res.ok) {
        toast.success(
          statusVerifikasi === "lunas" ? "Pembayaran disetujui!" : "Pembayaran ditolak."
        );
        setVerifikasiTarget(null);
        await fetchList();
      } else {
        toast.error("Gagal memverifikasi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (p: PembayaranItem) => {
    if (!confirm(`Hapus tagihan "${p.namaPembayaran}"?`)) return;
    const res = await fetch(`/api/pembayaran/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Tagihan dihapus.");
      await fetchList();
    } else {
      toast.error("Gagal menghapus.");
    }
  };

  const addKategori = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKategori.trim()) return;
    const res = await fetch("/api/jenis-pembayaran", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: newKategori.trim() }),
    });
    const json = await res.json();
    if (res.ok) {
      setJenisList([...jenisList, json.jenis]);
      setNewKategori("");
      toast.success("Kategori ditambah!");
    } else {
      toast.error(json.message || "Gagal menambah kategori.");
    }
  };

  const deleteKategori = async (id: number) => {
    const res = await fetch(`/api/jenis-pembayaran/${id}`, { method: "DELETE" });
    if (res.ok) {
      setJenisList(jenisList.filter((j) => j.id !== id));
      toast.success("Kategori dihapus.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-800">Pembayaran</h2>
        <div className="flex flex-wrap gap-1.5">
          <Button variant="outline" size="sm" onClick={() => setShowKategori(true)}>
            <Tags className="w-3.5 h-3.5" />
            Kategori
          </Button>
          <Button size="sm" onClick={() => setShowGenerate(true)}>
            <Zap className="w-3.5 h-3.5" />
            Generate
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditItem(null);
              setForm({
                nis: "",
                jenis: jenisList[0]?.nama || "SPP",
                namaPembayaran: "",
                nominal: "",
                tglJatuhTempo: "",
              });
              setShowModal(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </Button>
        </div>
      </div>

      {/* Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Cari santri / tagihan..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              fetchList(filterJenis, filterStatus, e.target.value);
            }}
            className="pl-10"
          />
        </div>
        <select
          value={filterJenis}
          onChange={(e) => {
            setFilterJenis(e.target.value);
            fetchList(e.target.value, filterStatus, search);
          }}
          className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">Semua Kategori</option>
          {jenisList.map((j) => (
            <option key={j.id} value={j.nama}>
              {j.nama}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            fetchList(filterJenis, e.target.value, search);
          }}
          className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="semua">Semua Status</option>
          <option value="belum">Belum Bayar</option>
          <option value="dicicil">Dicicil</option>
          <option value="lunas">Lunas</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {list.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Tidak ada data tagihan.
          </Card>
        )}
        {list.map((p, idx) => {
          const percent = p.nominal > 0 ? Math.min(100, (p.totalDibayar / p.nominal) * 100) : 0;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.02, 0.15) }}
            >
              <Card className="px-4 py-2.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary">{p.jenis}</Badge>
                    <Badge
                      variant={
                        p.status === "lunas"
                          ? "success"
                          : p.status === "ditolak"
                          ? "destructive"
                          : "warning"
                      }
                    >
                      {p.status}
                    </Badge>
                    {p.bukti && (
                      <button
                        onClick={() => setShowBukti(p.bukti)}
                        className="text-[11px] bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full font-medium"
                      >
                        Lihat Bukti
                      </button>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditItem(p);
                        setForm({
                          nis: p.nis,
                          jenis: p.jenis,
                          namaPembayaran: p.namaPembayaran,
                          nominal: String(p.nominal),
                          tglJatuhTempo: p.tglJatuhTempo || "",
                        });
                        setShowModal(true);
                      }}
                      className="bg-slate-100 px-2.5 py-1 rounded-lg text-xs hover:bg-sky-50 hover:text-[#3D7ABA]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p)}
                      className="bg-red-50 text-red-500 px-2.5 py-1 rounded-lg text-xs hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-sm truncate mb-2">
                  {p.namaPembayaran}
                </h3>

                <div className="text-[11px] text-slate-500 space-y-0.5 mb-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">NIS</span>
                    <span className="font-medium">{p.nis}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Santri</span>
                    <span className="font-medium">{p.santri?.namaLengkap}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nominal</span>
                    <span className="font-medium font-mono">{formatRupiah(p.nominal)}</span>
                  </div>
                  {p.totalDibayar > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Dibayar</span>
                        <span className="font-medium font-mono">{formatRupiah(p.totalDibayar)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Sisa</span>
                        <span className="font-medium font-mono">{formatRupiah(p.sisa)}</span>
                      </div>
                    </>
                  )}
                </div>

                {p.totalDibayar > 0 && (
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mb-3">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                )}

                <div className="flex items-center gap-1.5 flex-wrap">
                  {p.status !== "lunas" && (
                    <>
                      <button
                        onClick={() => {
                          setShowCicilanId(p.id);
                          setNominalCicilan("");
                          setCicilanError("");
                        }}
                        className="text-[11px] bg-amber-100 text-amber-700 px-2.5 py-1 rounded-lg font-medium"
                      >
                        Cicilan
                      </button>
                      <button
                        onClick={() => handleLunasi(p)}
                        disabled={submitting}
                        className="text-[11px] bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-lg font-medium"
                      >
                        Lunasi
                      </button>
                    </>
                  )}
                  {p.statusVerifikasi === "menunggu" && p.bukti && (
                    <button
                      onClick={() => {
                        setVerifikasiTarget(p);
                        setVerifikasiNominal(String(p.sisa || p.nominal));
                      }}
                      className="text-[11px] bg-blue-100 text-blue-700 px-2.5 py-1 rounded-lg font-medium"
                    >
                      Verifikasi
                    </button>
                  )}
                </div>

                {showCicilanId === p.id && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 min-w-0">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs text-slate-400 font-medium pointer-events-none">
                          Rp
                        </span>
                        <input
                          type="number"
                          placeholder="Nominal cicilan..."
                          value={nominalCicilan}
                          onChange={(e) => {
                            setNominalCicilan(e.target.value);
                            setCicilanError("");
                          }}
                          className="w-full min-w-0 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                          autoFocus
                        />
                      </div>
                      <button
                        onClick={() => handleCicilan(p)}
                        disabled={submitting}
                        className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
                      >
                        Bayar
                      </button>
                      <button
                        onClick={() => setShowCicilanId(null)}
                        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {cicilanError && (
                      <p className="text-xs text-red-500 mt-1.5">{cicilanError}</p>
                    )}
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Modal Tambah / Edit */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Tagihan" : "Tambah Tagihan"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {!editItem && (
              <>
                <div className="space-y-1">
                  <Label>Santri</Label>
                  <select
                    value={form.nis}
                    onChange={(e) => setForm({ ...form, nis: e.target.value })}
                    className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                    required
                  >
                    <option value="">Pilih Santri</option>
                    {santris.map((s) => (
                      <option key={s.nis} value={s.nis}>
                        {s.namaLengkap} ({s.nis})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Kategori</Label>
                  <select
                    value={form.jenis}
                    onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                    className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                  >
                    {jenisList.map((j) => (
                      <option key={j.id} value={j.nama}>
                        {j.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div className="space-y-1">
              <Label>Nama Pembayaran</Label>
              <Input
                value={form.namaPembayaran}
                onChange={(e) => setForm({ ...form, namaPembayaran: e.target.value })}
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
              <Label>Jatuh Tempo (opsional)</Label>
              <Input
                type="date"
                value={form.tglJatuhTempo}
                onChange={(e) => setForm({ ...form, tglJatuhTempo: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {editItem ? "Update" : "Simpan"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Generate */}
      <Dialog open={showGenerate} onOpenChange={setShowGenerate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Tagihan Massal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleGenerate} className="space-y-3">
            <div className="space-y-1">
              <Label>Jenis</Label>
              <select
                value={genForm.jenis}
                onChange={(e) => setGenForm({ ...genForm, jenis: e.target.value })}
                className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
              >
                {jenisList.map((j) => (
                  <option key={j.id} value={j.nama}>
                    {j.nama}
                  </option>
                ))}
              </select>
            </div>
            {genForm.jenis === "SPP" && (
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={genForm.semester}
                  onChange={(e) => setGenForm({ ...genForm, semester: e.target.value })}
                  className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="Semester Gasal">Semester Gasal</option>
                  <option value="Semester Genap">Semester Genap</option>
                </select>
                <Input
                  value={genForm.tahun}
                  onChange={(e) => setGenForm({ ...genForm, tahun: e.target.value })}
                />
              </div>
            )}
            {genForm.jenis === "Kas" && (
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={genForm.bulan}
                  onChange={(e) => setGenForm({ ...genForm, bulan: e.target.value })}
                  className="h-10 rounded-2xl border border-slate-200 bg-white px-2 text-sm"
                >
                  {[
                    "Januari","Februari","Maret","April","Mei","Juni",
                    "Juli","Agustus","September","Oktober","November","Desember",
                  ].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <Input
                  value={genForm.tahun}
                  onChange={(e) => setGenForm({ ...genForm, tahun: e.target.value })}
                />
                <select
                  value={genForm.target}
                  onChange={(e) => setGenForm({ ...genForm, target: e.target.value })}
                  className="h-10 rounded-2xl border border-slate-200 bg-white px-2 text-sm"
                >
                  <option value="semua">Semua</option>
                  <option value="putra">Putra</option>
                  <option value="putri">Putri</option>
                </select>
              </div>
            )}
            {!["SPP", "Kas"].includes(genForm.jenis) && (
              <Input
                placeholder="Masukkan nama tagihan"
                value={genForm.namaPembayaran}
                onChange={(e) => setGenForm({ ...genForm, namaPembayaran: e.target.value })}
                required
              />
            )}
            <Input
              type="number"
              placeholder="Masukkan nominal tagihan"
              value={genForm.nominal}
              onChange={(e) => setGenForm({ ...genForm, nominal: e.target.value })}
              required
            />
            <Input
              placeholder="Masukkan NIS yang dikecualikan (pisahkan dengan koma)"
              value={genForm.kecualikan}
              onChange={(e) => setGenForm({ ...genForm, kecualikan: e.target.value })}
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              Generate Sekarang
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Kategori */}
      <Dialog open={showKategori} onOpenChange={setShowKategori}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kategori Pembayaran</DialogTitle>
          </DialogHeader>
          <form onSubmit={addKategori} className="flex gap-2 mb-4">
            <Input
              placeholder="Kategori baru..."
              value={newKategori}
              onChange={(e) => setNewKategori(e.target.value)}
            />
            <Button type="submit" className="shrink-0">Tambah</Button>
          </form>
          <div className="space-y-2">
            {jenisList.map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 text-sm"
              >
                <span>{j.nama}</span>
                <button
                  onClick={() => deleteKategori(j.id)}
                  className="text-xs text-red-500 hover:underline"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Verifikasi */}
      <Dialog open={!!verifikasiTarget} onOpenChange={() => setVerifikasiTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verifikasi Bukti Transfer</DialogTitle>
          </DialogHeader>
          {verifikasiTarget?.bukti && (
            <Image
              src={verifikasiTarget.bukti}
              alt="Bukti Transfer"
              width={500}
              height={320}
              unoptimized
              className="w-full h-auto rounded-2xl max-h-64 object-contain bg-slate-50 mb-3"
            />
          )}
          <div className="space-y-2">
            <Label>Nominal Diterima</Label>
            <Input
              type="number"
              value={verifikasiNominal}
              onChange={(e) => setVerifikasiNominal(e.target.value)}
            />
            <div className="flex gap-2 pt-2">
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => handleVerifikasi("ditolak")}
                disabled={submitting}
              >
                Tolak
              </Button>
              <Button
                className="flex-1"
                onClick={() => handleVerifikasi("lunas")}
                disabled={submitting}
              >
                Setujui
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Lihat Bukti */}
      <Dialog open={!!showBukti} onOpenChange={() => setShowBukti(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bukti Transfer</DialogTitle>
          </DialogHeader>
          {showBukti && (
            <Image
              src={showBukti}
              alt="Bukti Transfer"
              width={600}
              height={420}
              unoptimized
              className="w-full h-auto rounded-2xl max-h-96 object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
