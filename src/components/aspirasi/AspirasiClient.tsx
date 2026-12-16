"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Send, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AspirasiItem {
  id: number;
  namaPengirim: string;
  pesan: string;
  status: string;
  tanggapan: string | null;
  createdAt: string;
}

export default function AspirasiClient({
  isAdmin,
  list,
}: {
  isAdmin: boolean;
  list: AspirasiItem[];
}) {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [isAnonim, setIsAnonim] = useState(false);
  const [target, setTarget] = useState<AspirasiItem | null>(null);
  const [tanggapan, setTanggapan] = useState("");
  const [status, setStatus] = useState("selesai");
  const [submitting, setSubmitting] = useState(false);

  const handleKirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/aspirasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pesan, isAnonim }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Aspirasi terkirim!");
        setPesan("");
        router.refresh();
      } else {
        toast.error(json.message || "Gagal mengirim.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleTanggapi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/aspirasi/${target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, tanggapan }),
      });
      if (res.ok) {
        toast.success("Tanggapan disimpan!");
        setTarget(null);
        setTanggapan("");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus aspirasi ini?")) return;
    const res = await fetch(`/api/aspirasi/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Aspirasi dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-800">Kotak Aspirasi Santri</h2>

      {!isAdmin && (
        <Card className="px-4 py-2.5">
          <form onSubmit={handleKirim} className="space-y-3">
            <Input
              placeholder="Tulis aspirasi, masukan, atau keluhan..."
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              required
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonim}
                  onChange={(e) => setIsAnonim(e.target.checked)}
                />
                Kirim sebagai Anonim
              </label>
              <Button type="submit" size="sm" disabled={submitting}>
                <Send className="w-3.5 h-3.5" />
                Kirim
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-2.5">
        {list.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Belum ada aspirasi.
          </Card>
        )}
        {list.map((a) => (
          <Card key={a.id} className="px-4 py-2.5 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm">{a.namaPengirim}</p>
                <p className="text-[11px] text-slate-400">
                  {new Date(a.createdAt).toLocaleDateString("id-ID")}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge
                  variant={
                    a.status === "selesai"
                      ? "success"
                      : a.status === "diproses"
                      ? "warning"
                      : "secondary"
                  }
                >
                  {a.status}
                </Badge>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-700">{a.pesan}</p>
            {a.tanggapan && (
              <div className="rounded-xl bg-sky-50 p-3 text-xs text-slate-700">
                <span className="font-semibold text-[#3D7ABA]">Tanggapan Admin: </span>
                {a.tanggapan}
              </div>
            )}
            {isAdmin && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setTarget(a);
                  setTanggapan(a.tanggapan || "");
                  setStatus(a.status);
                }}
              >
                Tanggapi
              </Button>
            )}
          </Card>
        ))}
      </div>

      <Dialog open={!!target} onOpenChange={() => setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tanggapi Aspirasi</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTanggapi} className="space-y-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="diterima">Diterima</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
            </select>
            <Input
              placeholder="Tulis tanggapan..."
              value={tanggapan}
              onChange={(e) => setTanggapan(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              Simpan
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
