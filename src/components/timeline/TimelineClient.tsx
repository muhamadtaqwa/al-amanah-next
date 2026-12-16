"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TimelineItem {
  id: number;
  tanggal: string;
  waktu: string | null;
  acara: string;
  tempat: string | null;
}

function formatTanggalTimeline(tgl: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(tgl);
  if (!match) return tgl;
  const [, y, m, d] = match;
  const dt = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(dt.getTime())) return tgl;
  return dt.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TimelineClient({
  isAdmin,
  items,
}: {
  isAdmin: boolean;
  items: TimelineItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ tanggal: "", waktu: "", acara: "", tempat: "" });
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditId(null);
    setForm({ tanggal: "", waktu: "", acara: "", tempat: "" });
    setOpen(true);
  };

  const openEdit = (item: TimelineItem) => {
    setEditId(item.id);
    setForm({
      tanggal: item.tanggal,
      waktu: item.waktu ? item.waktu.slice(0, 5) : "",
      acara: item.acara,
      tempat: item.tempat || "",
    });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `/api/timeline/${editId}` : "/api/timeline",
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      if (res.ok) {
        toast.success(editId ? "Acara diupdate!" : "Acara ditambah!");
        setOpen(false);
        setEditId(null);
        setForm({ tanggal: "", waktu: "", acara: "", tempat: "" });
        router.refresh();
      } else {
        toast.error(editId ? "Gagal mengupdate." : "Gagal menambah.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus acara?")) return;
    const res = await fetch(`/api/timeline/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Acara dihapus!");
      router.refresh();
    } else {
      toast.error("Gagal menghapus.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Timeline Pondok</h2>
        {isAdmin && (
          <Button
            size="icon"
            onClick={openCreate}
            aria-label="Tambah Acara"
            title="Tambah Acara"
          >
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="relative pl-6 ml-[7px] space-y-3 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-[#3D7ABA]/20">
        {items.length === 0 && (
          <p className="text-slate-400 text-sm">Belum ada acara mendatang.</p>
        )}
        {items.map((item) => (
          <div key={item.id} className="relative">
            <div className="absolute -left-[31px] top-6 w-4 h-4 bg-[#3D7ABA] rounded-full border-2 border-white dark:border-slate-950 shadow" />
            <Card className="rounded-2xl p-3 flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-[#3D7ABA] font-medium">
                  {formatTanggalTimeline(item.tanggal)}
                  {item.waktu && ` • ${item.waktu.slice(0, 5)}`}
                  {item.tempat && ` • ${item.tempat}`}
                </p>
                <p className="text-sm font-medium text-slate-800 mt-0.5">
                  {item.acara}
                </p>
              </div>
              {isAdmin && (
                <div className="flex flex-col border-l border-slate-200 pl-2.5 ml-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="text-xs text-slate-400 hover:text-[#3D7ABA] py-0.5 text-left"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-xs text-red-400 hover:text-red-500 py-0.5 border-t border-slate-100 text-left"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </Card>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-[30px] p-8">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {editId ? "Edit" : "Tambah"} Acara
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                className="h-auto py-2.5 min-w-0"
                required
              />
              <Input
                type="time"
                value={form.waktu}
                onChange={(e) => setForm({ ...form, waktu: e.target.value })}
                className="h-auto py-2.5 min-w-0"
              />
            </div>
            <Input
              placeholder="Masukkan nama acara"
              value={form.acara}
              onChange={(e) => setForm({ ...form, acara: e.target.value })}
              className="h-auto py-2.5"
              required
            />
            <Input
              placeholder="Masukkan lokasi acara"
              value={form.tempat}
              onChange={(e) => setForm({ ...form, tempat: e.target.value })}
              className="h-auto py-2.5"
            />
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-auto py-3 font-normal"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="flex-1 h-auto py-3"
                disabled={submitting}
              >
                {submitting ? "Menyimpan..." : editId ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
