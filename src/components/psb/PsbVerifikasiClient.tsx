"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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

interface PsbItem {
  id: number;
  nik: string;
  namaLengkap: string;
  jenisKelamin: string;
  programStudi: string;
  nomorHp: string;
  buktiPembayaran: string | null;
  status: string;
  catatan: string | null;
}

export default function PsbVerifikasiClient({
  initialList,
}: {
  initialList: PsbItem[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [showBukti, setShowBukti] = useState<string | null>(null);
  const [tolakTarget, setTolakTarget] = useState<PsbItem | null>(null);
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = initialList.filter((p) => {
    const matchStatus = filterStatus === "semua" || p.status === filterStatus;
    const matchSearch =
      p.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
      p.nik.includes(search);
    return matchStatus && matchSearch;
  });

  const handleVerifikasi = async (id: number, status: "diterima" | "ditolak") => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/psb/${id}/verifikasi`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, catatan: status === "ditolak" ? catatan : null }),
      });
      if (res.ok) {
        toast.success(status === "diterima" ? "Pendaftar diterima!" : "Pendaftar ditolak.");
        setTolakTarget(null);
        setCatatan("");
        router.refresh();
      } else {
        toast.error("Gagal memverifikasi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatalkan = async (id: number) => {
    if (!confirm("Kembalikan status ke menunggu?")) return;
    const res = await fetch(`/api/psb/${id}/batalkan`, { method: "PUT" });
    if (res.ok) {
      toast.success("Status dikembalikan ke menunggu.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-800">Verifikasi PSB</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input
          placeholder="Cari nama atau NIK..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="semua">Semua Status</option>
          <option value="menunggu">Menunggu</option>
          <option value="diterima">Diterima</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Belum ada pendaftar PSB.
          </Card>
        )}
        {filtered.map((p) => (
          <Card key={p.id} className="px-4 py-2.5 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-sm">{p.namaLengkap}</h3>
                <p className="text-xs text-slate-400">
                  NIK: {p.nik} • {p.programStudi}
                </p>
              </div>
              <Badge
                variant={
                  p.status === "diterima"
                    ? "success"
                    : p.status === "ditolak"
                    ? "destructive"
                    : "warning"
                }
              >
                {p.status}
              </Badge>
            </div>

            {p.buktiPembayaran && (
              <button
                onClick={() => setShowBukti(p.buktiPembayaran)}
                className="text-xs text-[#3D7ABA] hover:underline font-medium"
              >
                Lihat Bukti Transfer
              </button>
            )}

            {p.status === "menunggu" ? (
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handleVerifikasi(p.id, "diterima")}
                  disabled={submitting}
                >
                  Terima
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => setTolakTarget(p)}
                  disabled={submitting}
                >
                  Tolak
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => handleBatalkan(p.id)}
              >
                Batalkan Verifikasi
              </Button>
            )}
          </Card>
        ))}
      </div>

      <Dialog open={!!showBukti} onOpenChange={() => setShowBukti(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bukti Pembayaran PSB</DialogTitle>
          </DialogHeader>
          {showBukti && (
            <Image
              src={showBukti}
              alt="Bukti PSB"
              width={600}
              height={420}
              unoptimized
              className="w-full h-auto rounded-2xl max-h-96 object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!tolakTarget} onOpenChange={() => setTolakTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Pendaftar</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Alasan penolakan (opsional)"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => tolakTarget && handleVerifikasi(tolakTarget.id, "ditolak")}
              disabled={submitting}
            >
              Konfirmasi Tolak
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
