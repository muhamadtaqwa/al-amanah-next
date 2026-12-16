"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showLupa, setShowLupa] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal login.");
        toast.error(data.message || "Gagal login.");
        return;
      }

      toast.success("Login berhasil!");
      router.push("/");
      router.refresh();
    } catch {
      setError("Koneksi ke server gagal.");
      toast.error("Koneksi ke server gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#EEF8FD] flex items-center justify-center p-6 md:p-0">
      <div
        className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#3D7ABA]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#20B5E8]/20 blur-3xl"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-4xl"
      >
        <div className="grid md:grid-cols-2 items-center">
          <div className="hidden md:flex flex-col items-center justify-center p-10 text-center">
            <Image
              src="/images/logo-alamanah.webp"
              alt="Logo Al-Amanah"
              width={256}
              height={256}
              priority
              className="w-64 h-auto mb-6"
            />
            <h1 className="text-3xl font-bold text-slate-800">
              Al-Amanah Mobile
            </h1>
            <p className="mt-2 text-slate-500">
              Sistem Informasi Pondok Pesantren
            </p>
            <p className="mt-6 text-xs text-slate-400">
              © 2026 Pondok Pesantren Al-Amanah
            </p>
          </div>

          <div className="w-full max-w-md mx-auto md:mx-0 md:ml-auto">
            <div className="mb-8 text-center md:hidden">
              <Image
                src="/images/logo-alamanah.webp"
                alt="Logo Al-Amanah"
                width={224}
                height={224}
                priority
                className="mx-auto w-56 h-auto"
              />
              <h1 className="mt-4 text-2xl font-bold text-slate-800">
                Al-Amanah Mobile
              </h1>
              <p className="mt-2 text-slate-500 text-sm">
                Sistem Informasi Pondok Pesantren
              </p>
            </div>

            <div className="rounded-[30px] border border-sky-100 bg-white p-8 shadow-2xl">
              <h2 className="mb-6 text-center text-2xl font-bold text-slate-700">
                Selamat Datang
              </h2>

              {error && (
                <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="username">Username / NIS / NIU</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowLupa(true)}
                    className="text-xs text-[#3D7ABA] hover:underline font-medium"
                  >
                    Lupa password?
                  </button>
                </div>

                <Button type="submit" disabled={loading} className="w-full h-11">
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    "Masuk"
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </motion.div>

      <Dialog open={showLupa} onOpenChange={setShowLupa}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lupa Password</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 leading-relaxed">
            Silakan hubungi pengurus atau admin pondok untuk melakukan reset
            password akun Anda.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
