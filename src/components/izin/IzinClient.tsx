"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface IzinItem {
  id: number;
  nis: string;
  nama: string;
  tanggal: string;
  tanggalSelesai: string;
  totalHari: number;
  keterangan: string;
}

export default function IzinClient({
  role,
  bulan,
  tahun,
  izins,
}: {
  role: string;
  bulan: number;
  tahun: number;
  izins: IzinItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    tanggalSelesai: new Date().toISOString().slice(0, 10),
    keterangan: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/izin-santri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Izin berhasil diajukan!");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(json.message || "Gagal mengajukan izin.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Batalkan izin ini?")) return;
    const res = await fetch(`/api/izin-santri/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Izin dibatalkan.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Izin Santri</h2>
          <p className="text-xs text-slate-400">
            Bulan {bulan}/{tahun}
          </p>
        </div>
        {role === "santri" && (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" />
            Ajukan Izin
          </Button>
        )}
      </div>

      <div className="space-y-2.5">
        {izins.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Tidak ada data izin pada bulan ini.
          </Card>
        )}
        {izins.map((i) => (
          <Card key={i.id} className="px-4 py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-slate-800">{i.nama}</p>
                <p className="text-xs text-slate-400">
                  {i.nis} • {i.tanggal} s/d {i.tanggalSelesai} ({i.totalHari} hari)
                </p>
                <p className="text-xs text-amber-600 mt-1.5 italic">{i.keterangan}</p>
              </div>
              <button
                onClick={() => handleDelete(i.id)}
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajukan Izin Santri</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Dari Tanggal</Label>
                <Input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Sampai Tanggal</Label>
                <Input
                  type="date"
                  value={form.tanggalSelesai}
                  onChange={(e) => setForm({ ...form, tanggalSelesai: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Keterangan</Label>
              <Input
                placeholder="Alasan izin..."
                value={form.keterangan}
                onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Izin"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
