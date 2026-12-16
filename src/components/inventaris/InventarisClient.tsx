"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface InventarisItem {
  id: number;
  kode: string;
  namaBarang: string;
  kategori: string | null;
  jumlah: number;
  kondisi: string;
  lokasi: string | null;
}

export default function InventarisClient({ items }: { items: InventarisItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    kode: "",
    namaBarang: "",
    kategori: "",
    jumlah: "1",
    kondisi: "baik",
    lokasi: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/inventaris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Barang inventaris ditambah!");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(json.message || "Gagal menambah.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus barang ini?")) return;
    const res = await fetch(`/api/inventaris/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Barang dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Inventaris Pondok</h2>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" />
          Tambah Barang
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada data inventaris.
          </Card>
        )}
        {items.map((item) => (
          <Card key={item.id} className="px-4 py-2.5 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-[#3D7ABA]">
                  {item.kode}
                </span>
                <Badge variant={item.kondisi === "baik" ? "success" : "warning"}>
                  {item.kondisi}
                </Badge>
              </div>
              <h3 className="font-semibold text-sm mt-1">{item.namaBarang}</h3>
              <p className="text-xs text-slate-400">
                Jumlah: {item.jumlah} • Lokasi: {item.lokasi || "-"}
              </p>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Inventaris</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Kode *</Label>
                <Input
                  placeholder="Masukkan kode barang"
                  value={form.kode}
                  onChange={(e) => setForm({ ...form, kode: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Jumlah *</Label>
                <Input
                  type="number"
                  value={form.jumlah}
                  onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Nama Barang *</Label>
              <Input
                value={form.namaBarang}
                onChange={(e) => setForm({ ...form, namaBarang: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Kondisi</Label>
                <select
                  value={form.kondisi}
                  onChange={(e) => setForm({ ...form, kondisi: e.target.value })}
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="baik">Baik</option>
                  <option value="rusak_ringan">Rusak Ringan</option>
                  <option value="rusak_berat">Rusak Berat</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Lokasi</Label>
                <Input
                  value={form.lokasi}
                  onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              Simpan
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
