"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, KeyRound, UserPen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppUser } from "@/components/layout/AppShell";

interface SantriDetail {
  namaLengkap: string;
  nik: string | null;
  tempatLahir: string | null;
  tanggalLahir: string | null;
  jenisKelamin: string;
  alamat: string | null;
  desa: string | null;
  kecamatan: string | null;
  kabupaten: string | null;
  provinsi: string | null;
  programStudi: string | null;
  angkatan: string | null;
  kamar: string | null;
  nomorHp: string | null;
  namaAyah: string | null;
  nikAyah: string | null;
  pekerjaanAyah: string | null;
  namaIbu: string | null;
  nikIbu: string | null;
  pekerjaanIbu: string | null;
  noHpOrangTua: string | null;
}

interface UstadzDetail {
  namaLengkap: string;
  nipNuptk: string | null;
  nik: string | null;
  tempatLahir: string | null;
  tanggalLahir: string | null;
  jenisKelamin: string | null;
  pendidikanTerakhir: string | null;
  alamat: string | null;
  nomorHp: string | null;
}

type BioForm = Record<string, string>;

function toBioForm(
  role: string,
  santri?: SantriDetail | null,
  ustadz?: UstadzDetail | null
): BioForm {
  if (role === "santri" && santri) {
    return {
      namaLengkap: santri.namaLengkap || "",
      nik: santri.nik || "",
      tempatLahir: santri.tempatLahir || "",
      tanggalLahir: santri.tanggalLahir || "",
      jenisKelamin: santri.jenisKelamin || "laki-laki",
      alamat: santri.alamat || "",
      desa: santri.desa || "",
      kecamatan: santri.kecamatan || "",
      kabupaten: santri.kabupaten || "",
      provinsi: santri.provinsi || "",
      programStudi: santri.programStudi || "",
      angkatan: santri.angkatan || "",
      kamar: santri.kamar || "",
      nomorHp: santri.nomorHp || "",
      namaAyah: santri.namaAyah || "",
      nikAyah: santri.nikAyah || "",
      pekerjaanAyah: santri.pekerjaanAyah || "",
      namaIbu: santri.namaIbu || "",
      nikIbu: santri.nikIbu || "",
      pekerjaanIbu: santri.pekerjaanIbu || "",
      noHpOrangTua: santri.noHpOrangTua || "",
    };
  }
  if (role === "ustadz" && ustadz) {
    return {
      namaLengkap: ustadz.namaLengkap || "",
      nipNuptk: ustadz.nipNuptk || "",
      nik: ustadz.nik || "",
      tempatLahir: ustadz.tempatLahir || "",
      tanggalLahir: ustadz.tanggalLahir || "",
      jenisKelamin: ustadz.jenisKelamin || "laki-laki",
      pendidikanTerakhir: ustadz.pendidikanTerakhir || "",
      alamat: ustadz.alamat || "",
      nomorHp: ustadz.nomorHp || "",
    };
  }
  return {};
}

const SANTRI_FIELDS: { name: string; label: string; type?: string; required?: boolean }[] = [
  { name: "namaLengkap", label: "Nama Lengkap", required: true },
  { name: "nik", label: "NIK" },
  { name: "tempatLahir", label: "Tempat Lahir" },
  { name: "tanggalLahir", label: "Tanggal Lahir", type: "date" },
  { name: "nomorHp", label: "Nomor HP" },
  { name: "programStudi", label: "Program Studi" },
  { name: "angkatan", label: "Angkatan" },
  { name: "kamar", label: "Kamar" },
  { name: "alamat", label: "Alamat" },
  { name: "desa", label: "Desa" },
  { name: "kecamatan", label: "Kecamatan" },
  { name: "kabupaten", label: "Kabupaten" },
  { name: "provinsi", label: "Provinsi" },
  { name: "namaAyah", label: "Nama Ayah" },
  { name: "nikAyah", label: "NIK Ayah" },
  { name: "pekerjaanAyah", label: "Pekerjaan Ayah" },
  { name: "namaIbu", label: "Nama Ibu" },
  { name: "nikIbu", label: "NIK Ibu" },
  { name: "pekerjaanIbu", label: "Pekerjaan Ibu" },
  { name: "noHpOrangTua", label: "No. HP Orang Tua" },
];

const USTADZ_FIELDS: { name: string; label: string; type?: string; required?: boolean }[] = [
  { name: "namaLengkap", label: "Nama Lengkap", required: true },
  { name: "nipNuptk", label: "NIP / NUPTK" },
  { name: "nik", label: "NIK" },
  { name: "tempatLahir", label: "Tempat Lahir" },
  { name: "tanggalLahir", label: "Tanggal Lahir", type: "date" },
  { name: "pendidikanTerakhir", label: "Pendidikan Terakhir" },
  { name: "nomorHp", label: "Nomor HP" },
  { name: "alamat", label: "Alamat" },
];

export default function ProfilClient({
  user,
  santriDetail,
  ustadzDetail,
}: {
  user: AppUser;
  santriDetail: SantriDetail | null;
  ustadzDetail: UstadzDetail | null;
}) {
  const router = useRouter();
  const [passwordLama, setPasswordLama] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savingBio, setSavingBio] = useState(false);
  const [bio, setBio] = useState<BioForm>(() =>
    toBioForm(user.role, santriDetail, ustadzDetail)
  );

  const profil = user.ustadz || user.santri;
  const nama =
    user.role === "admin" ? "Admin Pondok" : bio.namaLengkap || profil?.namaLengkap || user.username;

  const canEditBio =
    (user.role === "santri" && !!santriDetail) ||
    (user.role === "ustadz" && !!ustadzDetail);
  const bioFields = user.role === "santri" ? SANTRI_FIELDS : USTADZ_FIELDS;

  const handleSaveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBio(true);
    try {
      const res = await fetch("/api/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bio),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Biodata berhasil diperbarui!");
        router.refresh();
      } else {
        toast.error(json.message || "Gagal memperbarui biodata.");
      }
    } finally {
      setSavingBio(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/profil/ganti-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passwordLama, passwordBaru }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Password berhasil diubah!");
        setPasswordLama("");
        setPasswordBaru("");
      } else {
        toast.error(json.message || "Gagal mengubah password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="px-5 py-4 text-center bg-gradient-to-br from-[#3D7ABA] to-[#20B5E8] text-white border-0">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold mx-auto mb-3">
            {nama.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-lg font-bold">{nama}</h2>
          <p className="text-xs text-white/75 capitalize mt-0.5">
            {user.role} • {user.username}
          </p>
          <Button
            variant="destructive"
            className="w-full mt-6"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            Keluar Aplikasi
          </Button>
        </Card>

        <Card className="px-5 py-4">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#3D7ABA]" />
            Ganti Password
          </h3>
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div className="space-y-1">
              <Label>Password Lama</Label>
              <Input
                type="password"
                value={passwordLama}
                onChange={(e) => setPasswordLama(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Password Baru (min 6 karakter)</Label>
              <Input
                type="password"
                value={passwordBaru}
                onChange={(e) => setPasswordBaru(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </form>
        </Card>
      </div>

      {canEditBio && (
        <Card className="px-5 py-4">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserPen className="w-4 h-4 text-[#3D7ABA]" />
            Edit Biodata
          </h3>
          <form onSubmit={handleSaveBio} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bioFields.map((field) => (
                <div key={field.name} className="space-y-1 min-w-0">
                  <Label>{field.label}</Label>
                  <Input
                    type={field.type || "text"}
                    value={bio[field.name] ?? ""}
                    onChange={(e) =>
                      setBio((prev) => ({ ...prev, [field.name]: e.target.value }))
                    }
                    required={field.required}
                  />
                </div>
              ))}
              <div className="space-y-1 min-w-0">
                <Label>Jenis Kelamin</Label>
                <select
                  value={bio.jenisKelamin || "laki-laki"}
                  onChange={(e) =>
                    setBio((prev) => ({ ...prev, jenisKelamin: e.target.value }))
                  }
                  className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="laki-laki">Laki-laki</option>
                  <option value="perempuan">Perempuan</option>
                </select>
              </div>
            </div>
            <Button type="submit" className="w-full sm:w-auto" disabled={savingBio}>
              {savingBio ? "Menyimpan..." : "Simpan Biodata"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
