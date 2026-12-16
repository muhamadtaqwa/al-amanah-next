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

interface LetterItem {
  id: number;
  kategori: string;
  nomorSurat: string;
  tanggal: string;
  perihal: string;
  tujuan: string | null;
}

export default function SuratClient({ letters }: { letters: LetterItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    kategori: "keluar",
    tanggal: new Date().toISOString().slice(0, 10),
    perihal: "",
    tujuan: "",
    isi: "",
    penandatangan: "Pengasuh Pondok",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/surat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Surat dibuat!");
        setOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal membuat surat.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus surat ini?")) return;
    const res = await fetch(`/api/surat/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Surat dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Administrasi Surat</h2>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" />
          Buat Surat
        </Button>
      </div>

      <div className="space-y-2.5">
        {letters.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Belum ada arsip surat.
          </Card>
        )}
        {letters.map((l) => (
          <Card key={l.id} className="px-4 py-2.5 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="default">{l.kategori}</Badge>
                <span className="text-xs font-mono font-bold text-[#3D7ABA]">
                  {l.nomorSurat}
                </span>
              </div>
              <h3 className="font-semibold text-sm mt-1">{l.perihal}</h3>
              <p className="text-xs text-slate-400">
                {l.tanggal} • Tujuan: {l.tujuan || "-"}
              </p>
            </div>
            <button
              onClick={() => handleDelete(l.id)}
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
            <DialogTitle>Buat Surat Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Kategori</Label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="masuk">Surat Masuk</option>
                  <option value="keluar">Surat Keluar</option>
                  <option value="keputusan">SK / Keputusan</option>
                </select>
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
            </div>
            <div className="space-y-1">
              <Label>Perihal *</Label>
              <Input
                value={form.perihal}
                onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Tujuan</Label>
              <Input
                value={form.tujuan}
                onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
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
