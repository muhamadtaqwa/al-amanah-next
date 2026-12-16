"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";
import { compressImageToWebp } from "@/lib/compressImage";

interface TagihanItem {
  id: number;
  nis: string;
  jenis: string;
  namaPembayaran: string;
  nominal: number;
  bukti: string | null;
  status: string;
  totalDibayar: number;
  sisa: number;
  santri: { nis: string; namaLengkap: string };
}

export default function TagihanClient({
  initialTagihan,
  rekening,
}: {
  initialTagihan: TagihanItem[];
  rekening: { bank: string; nomorRekening: string; atasNama: string } | null;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"semua" | "menunggu" | "lunas">("semua");
  const [uploadingId, setUploadingId] = useState<number | null>(null);

  const filtered = initialTagihan.filter((t) => {
    if (filter === "semua") return true;
    if (filter === "menunggu") return t.status !== "lunas";
    return t.status === "lunas";
  });

  const salin = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Tersalin!");
  };

  const handleUpload = async (id: number, file?: File) => {
    if (!file) return;
    setUploadingId(id);
    try {
      const compressed = await compressImageToWebp(file);
      const formData = new FormData();
      formData.append("bukti", compressed);
      const res = await fetch(`/api/pembayaran/${id}/upload-bukti`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal mengunggah bukti.");
        return;
      }
      toast.success("Bukti berhasil diupload!");
      router.refresh();
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-800">Tagihan Saya</h2>

      {rekening && (
        <Card className="px-4 py-2.5">
          <h4 className="text-xs font-semibold text-slate-500 mb-2">
            Rekening Yayasan ({rekening.bank})
          </h4>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-slate-400">No. Rekening</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold font-mono">{rekening.nomorRekening}</span>
              <button
                onClick={() => salin(rekening.nomorRekening)}
                className="text-[#3D7ABA]"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Atas Nama</span>
            <span className="font-medium">{rekening.atasNama}</span>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-2">
        {(["semua", "menunggu", "lunas"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`py-2 rounded-full text-xs font-semibold capitalize transition ${
              filter === f
                ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
                : "bg-white text-slate-500"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400">
            Tidak ada tagihan.
          </Card>
        )}
        {filtered.map((t) => (
          <Card key={t.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{t.jenis}</Badge>
                <Badge variant={t.status === "lunas" ? "success" : "warning"}>
                  {t.status}
                </Badge>
              </div>
              <p className="text-sm font-bold font-mono">{formatRupiah(t.nominal)}</p>
            </div>

            <h3 className="font-semibold text-sm mb-2">{t.namaPembayaran}</h3>

            {t.totalDibayar > 0 && (
              <div className="text-[11px] text-slate-500 space-y-0.5 mb-2">
                <div className="flex justify-between">
                  <span>Dibayar</span>
                  <span className="font-mono">{formatRupiah(t.totalDibayar)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sisa</span>
                  <span className="font-mono">{formatRupiah(t.sisa)}</span>
                </div>
              </div>
            )}

            {t.status !== "lunas" && (
              <div className="pt-3 border-t border-slate-100">
                {t.bukti ? (
                  <p className="text-xs text-[#3D7ABA] bg-sky-50 px-3 py-2 rounded-xl font-medium">
                    Bukti sudah diupload — menunggu verifikasi admin
                  </p>
                ) : (
                  <label className="flex items-center justify-center gap-2 bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-3 cursor-pointer hover:border-[#20B5E8] text-xs font-medium text-slate-600">
                    <Upload className="w-4 h-4 text-[#3D7ABA]" />
                    {uploadingId === t.id ? "Mengunggah..." : "Upload Bukti Transfer"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUpload(t.id, e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
