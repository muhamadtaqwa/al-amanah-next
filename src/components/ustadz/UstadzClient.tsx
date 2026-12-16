"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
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

export interface UstadzItem {
  id: number;
  niu: string;
  nipNuptk: string | null;
  nik: string | null;
  namaLengkap: string;
  jenisKelamin: string | null;
  pendidikanTerakhir: string | null;
  status: string;
  statusKepegawaian: string | null;
  nomorHp: string | null;
}

const EMPTY_FORM = {
  nipNuptk: "",
  nik: "",
  namaLengkap: "",
  jenisKelamin: "laki-laki",
  pendidikanTerakhir: "",
  status: "aktif",
  statusKepegawaian: "",
  nomorHp: "",
  password: "",
};

export default function UstadzClient({
  initialUstadzs,
}: {
  initialUstadzs: UstadzItem[];
}) {
  const router = useRouter();
  const [ustadzs, setUstadzs] = useState<UstadzItem[]>(initialUstadzs);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<UstadzItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = ustadzs.filter(
    (u) =>
      u.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
      u.niu.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (item: UstadzItem) => {
    setEditItem(item);
    setForm({
      nipNuptk: item.nipNuptk || "",
      nik: item.nik || "",
      namaLengkap: item.namaLengkap,
      jenisKelamin: item.jenisKelamin || "laki-laki",
      pendidikanTerakhir: item.pendidikanTerakhir || "",
      status: item.status || "aktif",
      statusKepegawaian: item.statusKepegawaian || "",
      nomorHp: item.nomorHp || "",
      password: "",
    });
    setOpen(true);
  };

  const refreshList = async () => {
    const res = await fetch("/api/ustadz");
    if (res.ok) {
      const json = await res.json();
      setUstadzs(json.ustadzs);
    }
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editItem ? `/api/ustadz/${editItem.id}` : "/api/ustadz";
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal menyimpan data ustadz.");
        return;
      }
      toast.success(
        editItem ? "Data ustadz diperbarui!" : "Ustadz berhasil ditambahkan!"
      );
      setOpen(false);
      await refreshList();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: UstadzItem) => {
    if (!confirm(`Hapus ustadz "${item.namaLengkap}" (${item.niu})?`)) return;
    const res = await fetch(`/api/ustadz/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Ustadz dihapus.");
      await refreshList();
    } else {
      toast.error("Gagal menghapus ustadz.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Data Ustadz</h2>
          <p className="text-xs text-slate-400">
            Total {filtered.length} ustadz terdaftar
          </p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="w-4 h-4" />
          Tambah Ustadz
        </Button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="Cari nama atau NIU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada data ustadz.
          </Card>
        )}
        {filtered.map((u, idx) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.02, 0.2) }}
          >
            <Card className="px-4 py-2.5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#3D7ABA] bg-sky-50 px-2 py-0.5 rounded-full">
                      {u.niu}
                    </span>
                    <Badge variant={u.status === "aktif" ? "success" : "warning"}>
                      {u.status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-sm text-slate-800 mt-1.5 truncate">
                    {u.namaLengkap}
                  </h3>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(u)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleDelete(u)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-400">Pendidikan</span>
                  <span className="font-medium">
                    {u.pendidikanTerakhir || "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kepegawaian</span>
                  <span className="font-medium">
                    {u.statusKepegawaian || "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">No. HP</span>
                  <span className="font-medium">{u.nomorHp || "-"}</span>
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
              {editItem ? `Edit Ustadz (${editItem.niu})` : "Tambah Ustadz"}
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
                <Label>Jenis Kelamin</Label>
                <select
                  value={form.jenisKelamin}
                  onChange={(e) =>
                    setForm({ ...form, jenisKelamin: e.target.value })
                  }
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="laki-laki">Laki-laki</option>
                  <option value="perempuan">Perempuan</option>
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
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label>Pendidikan Terakhir</Label>
                <Input
                  value={form.pendidikanTerakhir}
                  onChange={(e) =>
                    setForm({ ...form, pendidikanTerakhir: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status Kepegawaian</Label>
                <Input
                  placeholder="Tetap / Tidak Tetap"
                  value={form.statusKepegawaian}
                  onChange={(e) =>
                    setForm({ ...form, statusKepegawaian: e.target.value })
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
                  {editItem ? "Password Baru (opsional)" : "Password (default: ustadz123)"}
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
