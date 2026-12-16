"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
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

export default function HaidClient({
  isAdmin,
  haidAktif,
  riwayat,
  santriPutriList,
  activeSelf,
}: {
  isAdmin: boolean;
  haidAktif: {
    id: number;
    nis: string;
    nama: string;
    kamar: string | null;
    tglMulai: string;
    hariKe: number;
    isIstihadhah: boolean;
  }[];
  riwayat: {
    id: number;
    nis: string;
    nama: string;
    tglMulai: string;
    tglSelesai: string | null;
    durasiHari: number | null;
    status: string;
    catatan: string | null;
  }[];
  santriPutriList: { id: number; nis: string; namaLengkap: string }[];
  activeSelf: {
    id: number;
    tglMulai: string;
    hariKe: number;
    isIstihadhah: boolean;
  } | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [santriId, setSantriId] = useState("");
  const [tglMulai, setTglMulai] = useState("");
  const [tglSelesai, setTglSelesai] = useState("");
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleMulai = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/haid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          santriId: isAdmin ? Number(santriId) : undefined,
          tglMulai: tglMulai || undefined,
          tglSelesai: tglSelesai || null,
          catatan: catatan || null,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(
          tglSelesai ? "Riwayat haid dicatat!" : "Catatan haid dimulai!"
        );
        setOpen(false);
        setTglMulai("");
        setTglSelesai("");
        setCatatan("");
        router.refresh();
      } else {
        toast.error(json.message || "Gagal mencatat.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelesai = async (id: number) => {
    const res = await fetch(`/api/haid/${id}`, { method: "PUT" });
    if (res.ok) {
      toast.success("Ditandai suci / selesai haid!");
      router.refresh();
    } else {
      toast.error("Gagal mengupdate.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus catatan ini?")) return;
    const res = await fetch(`/api/haid/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Catatan dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Buku Haid Digital</h2>
        {isAdmin && (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" />
            Catat Haid
          </Button>
        )}
      </div>

      {!isAdmin && (
        <Card className="px-5 py-3 text-center space-y-2">
          {activeSelf ? (
            <>
              <Badge variant={activeSelf.isIstihadhah ? "destructive" : "warning"}>
                {activeSelf.isIstihadhah ? "Melebihi 15 Hari (Istihadhah)" : "Sedang Haid"}
              </Badge>
              <p className="text-2xl font-bold text-slate-800">
                Hari ke-{activeSelf.hariKe}
              </p>
              <p className="text-xs text-slate-400">
                Mulai: {formatDate(activeSelf.tglMulai)}
              </p>
              <Button onClick={() => handleSelesai(activeSelf.id)} className="w-full">
                <CheckCircle2 className="w-4 h-4" />
                Tandai Sudah Suci / Selesai
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-500">Status saat ini: Suci</p>
              <Button onClick={() => handleMulai()} disabled={submitting} className="w-full">
                Mulai Catat Haid Hari Ini
              </Button>
            </>
          )}
        </Card>
      )}

      {isAdmin && haidAktif.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase text-slate-400">
            Sedang Haid ({haidAktif.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {haidAktif.map((h) => (
              <Card key={h.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{h.nama}</p>
                  <p className="text-xs text-slate-400">
                    {h.nis} • Hari ke-{h.hariKe}
                  </p>
                  {h.isIstihadhah && (
                    <Badge variant="destructive" className="mt-1">
                      Istihadhah (&gt;15 hari)
                    </Badge>
                  )}
                </div>
                <Button size="sm" variant="outline" onClick={() => handleSelesai(h.id)}>
                  Selesai
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase text-slate-400">Riwayat</h3>
        {riwayat.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Belum ada riwayat catatan haid.
          </Card>
        )}
        {riwayat.map((r) => (
          <Card key={r.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-sm">{r.nama}</p>
                <Badge
                  variant={
                    r.status === "suci"
                      ? "success"
                      : r.status === "istihadhah"
                      ? "destructive"
                      : "warning"
                  }
                >
                  {r.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {formatDate(r.tglMulai)}
                {r.tglSelesai ? ` - ${formatDate(r.tglSelesai)} (${r.durasiHari} hari)` : " - Aktif"}
              </p>
            </div>
            <button
              onClick={() => handleDelete(r.id)}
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
            <DialogTitle>Catat Haid Santri Putri</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleMulai} className="space-y-3">
            <div className="space-y-1">
              <Label>Santri Putri</Label>
              <select
                value={santriId}
                onChange={(e) => setSantriId(e.target.value)}
                className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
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
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1 min-w-0">
                <Label>Tanggal Mulai</Label>
                <Input
                  type="date"
                  value={tglMulai}
                  onChange={(e) => setTglMulai(e.target.value)}
                />
              </div>
              <div className="space-y-1 min-w-0">
                <Label>Tanggal Selesai (opsional)</Label>
                <Input
                  type="date"
                  value={tglSelesai}
                  onChange={(e) => setTglSelesai(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Catatan (opsional)</Label>
              <Input value={catatan} onChange={(e) => setCatatan(e.target.value)} />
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
