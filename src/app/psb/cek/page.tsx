"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface PsbResult {
  id: number;
  nik: string;
  namaLengkap: string;
  programStudi: string;
  status: string;
  catatan: string | null;
}

export default function PsbCekPage() {
  const [nik, setNik] = useState("");
  const [hasil, setHasil] = useState<PsbResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCek = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/psb/cek", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nik }),
      });
      const json = await res.json();
      if (!res.ok) {
        setHasil(null);
        toast.error(json.message || "Data tidak ditemukan.");
        return;
      }
      setHasil(json.hasil);
    } catch {
      setHasil(null);
      toast.error("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF8FD] py-10 px-4">
      <Card className="max-w-md mx-auto p-6 space-y-4">
        <div className="text-center">
          <Image
            src="/images/logo-alamanah.webp"
            alt="Logo"
            width={140}
            height={56}
            className="h-14 w-auto mx-auto mb-2"
          />
          <h1 className="text-lg font-bold text-slate-800">
            Cek Status Pendaftaran PSB
          </h1>
        </div>

        <form onSubmit={handleCek} className="space-y-3">
          <Input
            placeholder="Masukkan NIK pendaftar"
            value={nik}
            onChange={(e) => setNik(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Memeriksa..." : "Cek Status"}
          </Button>
        </form>

        {hasil && (
          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">No. Pendaftaran</span>
              <span className="font-bold">#{hasil.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Nama</span>
              <span className="font-semibold">{hasil.namaLengkap}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Program Studi</span>
              <span className="font-medium">{hasil.programStudi}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Status</span>
              <Badge
                variant={
                  hasil.status === "diterima"
                    ? "success"
                    : hasil.status === "ditolak"
                    ? "destructive"
                    : "warning"
                }
              >
                {hasil.status}
              </Badge>
            </div>
            {hasil.catatan && (
              <p className="text-red-500 italic pt-1">Catatan: {hasil.catatan}</p>
            )}
            <div className="pt-2">
              <Link
                href={`/psb/cetak/${hasil.id}?nik=${encodeURIComponent(hasil.nik)}`}
                className="block w-full text-center py-2 rounded-2xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white text-xs font-semibold shadow"
              >
                Cetak Formulir
              </Link>
            </div>
          </div>
        )}

        <div className="text-center pt-2">
          <Link href="/psb" className="text-xs text-[#3D7ABA] hover:underline">
            Kembali ke Formulir PSB
          </Link>
        </div>
      </Card>
    </div>
  );
}
