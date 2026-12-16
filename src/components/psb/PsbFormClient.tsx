"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, Copy, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { compressImageToWebp } from "@/lib/compressImage";

const PRODI_LIST = [
  "S1 Pendidikan Agama Islam",
  "S1 Ilmu Al-Qur'an dan Tafsir",
  "S1 Hukum Keluarga Islam",
  "S1 Ekonomi Syariah",
  "S1 Manajemen",
  "S1 Teknologi Informasi",
  "S1 Psikologi",
  "S1 Kedokteran",
];

export default function PsbFormClient({
  rekening,
  nomorAdmin,
}: {
  rekening: { bank: string; nomorRekening: string; atasNama: string } | null;
  nomorAdmin: string;
}) {
  const [suksesId, setSuksesId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    nik: "",
    nisn: "",
    namaLengkap: "",
    tempatLahir: "",
    tanggalLahir: "",
    jenisKelamin: "laki-laki",
    alamat: "",
    programStudi: PRODI_LIST[0],
    angkatan: "2026",
    nomorHp: "",
    namaAyah: "",
    namaIbu: "",
    noHpOrangTua: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Upload bukti pembayaran dulu!");
      return;
    }

    setSubmitting(true);
    try {
      const compressed = await compressImageToWebp(file);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("buktiPembayaran", compressed);

      const res = await fetch("/api/psb", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Gagal mendaftar.");
        return;
      }

      toast.success("Pendaftaran berhasil!");
      setSuksesId(json.psb.id);
    } finally {
      setSubmitting(false);
    }
  };

  if (suksesId) {
    return (
      <div className="min-h-screen bg-[#EEF8FD] flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-lg font-bold">Pendaftaran Berhasil!</h2>
          <p className="text-xs text-slate-500">
            No. Pendaftaran Anda: <span className="font-bold">{suksesId}</span>.
            Simpan NIK Anda untuk cek status verifikasi.
          </p>
          <div className="flex gap-2">
            <Button asChild className="flex-1">
              <Link href="/psb/cek">Cek Status</Link>
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setSuksesId(null)}
            >
              Daftar Lagi
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF8FD] py-8 px-4">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="text-center space-y-1">
          <Image
            src="/images/logo-alamanah.webp"
            alt="Logo"
            width={160}
            height={64}
            className="h-16 w-auto mx-auto"
          />
          <h1 className="text-xl font-bold text-slate-800">
            Pendaftaran Santri Baru (PSB)
          </h1>
          <p className="text-xs text-slate-500">
            Pondok Pesantren Al-Amanah •{" "}
            <Link href="/psb/cek" className="text-[#3D7ABA] underline">
              Cek Status Pendaftaran
            </Link>
          </p>
        </div>

        <Card className="px-5 py-3.5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>NIK *</Label>
                <Input
                  value={form.nik}
                  onChange={(e) => setForm({ ...form, nik: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>NISN</Label>
                <Input
                  value={form.nisn}
                  onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Nama Lengkap *</Label>
              <Input
                value={form.namaLengkap}
                onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Jenis Kelamin *</Label>
                <select
                  value={form.jenisKelamin}
                  onChange={(e) => setForm({ ...form, jenisKelamin: e.target.value })}
                  className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="laki-laki">Laki-laki</option>
                  <option value="perempuan">Perempuan</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>No. HP Santri *</Label>
                <Input
                  value={form.nomorHp}
                  onChange={(e) => setForm({ ...form, nomorHp: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tempat Lahir</Label>
                <Input
                  value={form.tempatLahir}
                  onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Tanggal Lahir</Label>
                <Input
                  type="date"
                  value={form.tanggalLahir}
                  onChange={(e) => setForm({ ...form, tanggalLahir: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Program Studi *</Label>
              <select
                value={form.programStudi}
                onChange={(e) => setForm({ ...form, programStudi: e.target.value })}
                className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm"
              >
                {PRODI_LIST.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>Alamat</Label>
              <Input
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Nama Ayah</Label>
                <Input
                  value={form.namaAyah}
                  onChange={(e) => setForm({ ...form, namaAyah: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Nama Ibu</Label>
                <Input
                  value={form.namaIbu}
                  onChange={(e) => setForm({ ...form, namaIbu: e.target.value })}
                />
              </div>
            </div>

            {rekening && (
              <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3 text-xs space-y-1">
                <p className="font-semibold text-slate-700">
                  Transfer Pendaftaran ({rekening.bank})
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#3D7ABA]">
                    {rekening.nomorRekening}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(rekening.nomorRekening);
                      toast.success("Rekening disalin!");
                    }}
                    className="text-slate-500 hover:text-[#3D7ABA]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-500">a.n. {rekening.atasNama} • Admin WA: {nomorAdmin}</p>
              </div>
            )}

            <label className="flex flex-col items-center justify-center gap-1 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-5 cursor-pointer hover:border-[#20B5E8] text-xs text-slate-500">
              <Upload className="w-5 h-5 text-[#3D7ABA]" />
              <span>{file ? file.name : "Upload Bukti Transfer (JPG/PNG/WEBP, maks 5MB)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <Button type="submit" className="w-full h-11" disabled={submitting}>
              {submitting ? "Mengirim..." : "Daftar Sekarang"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
