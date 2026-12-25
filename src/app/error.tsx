"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white p-6 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-800">
            Terjadi Kesalahan
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Maaf, halaman gagal dimuat. Silakan coba muat ulang atau kembali ke
            beranda.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Button type="button" onClick={reset} size="sm" className="shrink-0">
            <RotateCcw className="w-4 h-4" />
            Coba Lagi
          </Button>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/">
              <Home className="w-4 h-4" />
              Beranda
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
