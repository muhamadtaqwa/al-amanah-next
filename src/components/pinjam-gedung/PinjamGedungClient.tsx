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

interface PinjamItem {
  id: number;
  namaPeminjam: string;
  gedung: string;
  tanggalMulai: string;
  tanggalSelesai: string | null;
  keperluan: string;
  status: string;
}

export default function PinjamGedungClient({ items }: { items: PinjamItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    namaPeminjam: "",
    gedung: "Aula Utama",
    tanggalMulai: new Date().toISOString().slice(0, 10),
    tanggalSelesai: new Date().toISOString().slice(0, 10),
    keperluan: "",
    status: "disetujui",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/pinjam-gedung", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Jadwal pinjam gedung disimpan!");
        setOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal menyimpan.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus jadwal ini?")) return;
    const res = await fetch(`/api/pinjam-gedung/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Jadwal dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Pinjam Gedung</h2>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" />
          Tambah Jadwal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada jadwal peminjaman gedung.
          </Card>
        )}
        {items.map((item) => (
          <Card key={item.id} className="px-4 py-2.5 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="default">{item.gedung}</Badge>
                <Badge variant="success">{item.status}</Badge>
              </div>
              <h3 className="font-semibold text-sm mt-1">{item.namaPeminjam}</h3>
              <p className="text-xs text-slate-400">
                {item.tanggalMulai}
                {item.tanggalSelesai && item.tanggalSelesai !== item.tanggalMulai
                  ? ` s/d ${item.tanggalSelesai}`
                  : ""}
              </p>
              <p className="text-xs text-slate-600 mt-1">{item.keperluan}</p>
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
            <DialogTitle>Tambah Peminjaman Gedung</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Nama Peminjam *</Label>
              <Input
                value={form.namaPeminjam}
                onChange={(e) => setForm({ ...form, namaPeminjam: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Gedung / Ruangan *</Label>
              <Input
                value={form.gedung}
                onChange={(e) => setForm({ ...form, gedung: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Tanggal Mulai</Label>
                <Input
                  type="date"
                  value={form.tanggalMulai}
                  onChange={(e) => setForm({ ...form, tanggalMulai: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Tanggal Selesai</Label>
                <Input
                  type="date"
                  value={form.tanggalSelesai}
                  onChange={(e) => setForm({ ...form, tanggalSelesai: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Keperluan *</Label>
              <Input
                value={form.keperluan}
                onChange={(e) => setForm({ ...form, keperluan: e.target.value })}
                required
              />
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
