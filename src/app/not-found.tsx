import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white p-6 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center">
          <FileQuestion className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-800">
            Halaman Tidak Ditemukan
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/">
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </Button>
      </div>
    </div>
  );
}
