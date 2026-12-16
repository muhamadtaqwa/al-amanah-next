"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, KeyRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppUser } from "@/components/layout/AppShell";

export default function ProfilClient({ user }: { user: AppUser }) {
  const router = useRouter();
  const [passwordLama, setPasswordLama] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const profil = user.ustadz || user.santri;
  const nama =
    user.role === "admin" ? "Admin Pondok" : profil?.namaLengkap || user.username;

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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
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
  );
}
