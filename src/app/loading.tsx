import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-slate-500">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] flex items-center justify-center text-white shadow-md">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <p className="text-xs font-medium text-slate-400">Memuat halaman...</p>
    </div>
  );
}
