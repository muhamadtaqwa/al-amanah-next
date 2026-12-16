"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2, Copy } from "lucide-react";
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

export interface SantriItem {
  id: number;
  nis: string;
  nisn: string | null;
  nik: string | null;
  namaLengkap: string;
  jenisKelamin: string;
  programStudi: string | null;
  angkatan: string | null;
  kamar: string | null;
  nomorHp: string | null;
  status: string;
  poinKedisiplinan: number;
}

const EMPTY_FORM = {
  jenisKelamin: "laki-laki",
  nisn: "",
  nik: "",
  namaLengkap: "",
  programStudi: "",
  angkatan: "",
  kamar: "",
  nomorHp: "",
  status: "aktif",
  password: "",
};

export default function SantriClient({
  initialSantris,
}: {
  initialSantris: SantriItem[];
}) {
  const router = useRouter();
  const [santris, setSantris] = useState<SantriItem[]>(initialSantris);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<SantriItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = santris.filter(
    (s) =>
      s.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase()) ||
      (s.nik || "").toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (item: SantriItem) => {
    setEditItem(item);
    setForm({
      jenisKelamin: item.jenisKelamin,
      nisn: item.nisn || "",
      nik: item.nik || "",
      namaLengkap: item.namaLengkap,
      programStudi: item.programStudi || "",
      angkatan: item.angkatan || "",
      kamar: item.kamar || "",
      nomorHp: item.nomorHp || "",
      status: item.status || "aktif",
      password: "",
    });
    setOpen(true);
  };

  const refreshList = async () => {
    const res = await fetch("/api/santri");
    if (res.ok) {
      const json = await res.json();
      setSantris(json.santris);
    }
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editItem ? `/api/santri/${editItem.id}` : "/api/santri";
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan data santri.");
        return;
      }
      toast.success(
        editItem ? "Data santri diperbarui!" : "Santri berhasil ditambahkan!"
      );
      setOpen(false);
      await refreshList();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: SantriItem) => {
    if (!confirm(`Hapus santri "${item.namaLengkap}" (${item.nis})?`)) return;
    const res = await fetch(`/api/santri/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Santri dihapus.");
      await refreshList();
    } else {
      toast.error("Gagal menghapus santri.");
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Disalin: ${text}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Data Santri</h2>
          <p className="text-xs text-slate-400">
            Total {filtered.length} santri terdaftar
          </p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="w-4 h-4" />
          Tambah Santri
        </Button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="Cari nama, NIS, atau NIK..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada data santri.
          </Card>
        )}
        {filtered.map((s, idx) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.02, 0.2) }}
          >
            <Card className="px-4 py-2.5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyText(s.nis)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#3D7ABA] bg-sky-50 px-2 py-0.5 rounded-full hover:bg-sky-100"
                      title="Salin NIS"
                    >
                      {s.nis}
                      <Copy className="w-3 h-3" />
                    </button>
                    <Badge
                      variant={
                        s.status === "aktif"
                          ? "success"
                          : s.status === "lulus"
                          ? "default"
                          : "warning"
                      }
                    >
                      {s.status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-sm text-slate-800 mt-1.5 truncate">
                    {s.namaLengkap}
                  </h3>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(s)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleDelete(s)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-400">Program Studi</span>
                  <span className="font-medium text-right">
                    {s.programStudi || "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kamar / Angkatan</span>
                  <span className="font-medium">
                    {s.kamar || "-"} • {s.angkatan || "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">No. HP</span>
                  <span className="font-medium">{s.nomorHp || "-"}</span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editItem ? `Edit Santri (${editItem.nis})` : "Tambah Santri"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nama Lengkap *</Label>
              <Input
                value={form.namaLengkap}
                onChange={(e) =>
                  setForm({ ...form, namaLengkap: e.target.value })
                }
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>Jenis Kelamin *</Label>
                <select
                  value={form.jenisKelamin}
                  onChange={(e) =>
                    setForm({ ...form, jenisKelamin: e.target.value })
                  }
                  disabled={!!editItem}
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="laki-laki">Laki-laki (PA)</option>
                  <option value="perempuan">Perempuan (PI)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="aktif">Aktif</option>
                  <option value="boyong">Boyong</option>
                  <option value="lulus">Lulus</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>NIK</Label>
                <Input
                  value={form.nik}
                  onChange={(e) => setForm({ ...form, nik: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>NISN</Label>
                <Input
                  value={form.nisn}
                  onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Program Studi</Label>
              <Input
                placeholder="Contoh: S1 Pendidikan Agama Islam"
                value={form.programStudi}
                onChange={(e) =>
                  setForm({ ...form, programStudi: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>Kamar</Label>
                <Input
                  value={form.kamar}
                  onChange={(e) => setForm({ ...form, kamar: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Angkatan</Label>
                <Input
                  value={form.angkatan}
                  onChange={(e) =>
                    setForm({ ...form, angkatan: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>No. HP</Label>
                <Input
                  value={form.nomorHp}
                  onChange={(e) =>
                    setForm({ ...form, nomorHp: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {editItem ? "Password Baru (opsional)" : "Password (default: santri123)"}
                </Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" className="flex-1" disabled={submitting}>
                {submitting ? "Menyimpan..." : editItem ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
