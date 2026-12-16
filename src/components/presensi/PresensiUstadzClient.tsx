"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/utils";

interface JadwalItem {
  id: number;
  niu: string;
  nama: string;
  sesi: string;
  kitab: string;
  honorDefault: number;
  sudahAbsen: boolean;
  status: string | null;
  honor: number;
  presensiId: number | null;
}

interface RekapItem {
  niu: string;
  nama: string;
  totalPertemuan: number;
  totalHadir: number;
  totalTidak: number;
  totalHonor: number;
}

export default function PresensiUstadzClient({
  isAdmin,
  jadwal,
  hari,
  tanggal,
  bulan,
  tahun,
  rekap,
}: {
  isAdmin: boolean;
  jadwal: JadwalItem[];
  hari: string;
  tanggal: string;
  bulan: number;
  tahun: number;
  rekap: RekapItem[];
}) {
  const router = useRouter();
  const namaBulan = new Date(tahun, bulan - 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const prevBulan = () => {
    const nextBulan = bulan === 1 ? 12 : bulan - 1;
    const nextTahun = bulan === 1 ? tahun - 1 : tahun;
    router.push(`/presensi?tanggal=${tanggal}&bulan=${nextBulan}&tahun=${nextTahun}`);
  };

  const nextBulan = () => {
    const nextBulan = bulan === 12 ? 1 : bulan + 1;
    const nextTahun = bulan === 12 ? tahun + 1 : tahun;
    router.push(`/presensi?tanggal=${tanggal}&bulan=${nextBulan}&tahun=${nextTahun}`);
  };

  const handleAbsen = async (j: JadwalItem, status: "hadir" | "tidak_hadir") => {
    const res = await fetch("/api/presensi-ustadz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        niu: j.niu,
        tanggal,
        status,
        honor: status === "hadir" ? j.honorDefault : 0,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success("Presensi tersimpan!");
      router.refresh();
    } else {
      toast.error(json.message || "Gagal menyimpan presensi.");
    }
  };

  const handleHapus = async (id: number) => {
    const res = await fetch(`/api/presensi-ustadz/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Presensi dihapus.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-800">Presensi Ustadz</h2>
        <input
          type="date"
          value={tanggal}
          onChange={(e) =>
            router.push(`/presensi?tanggal=${e.target.value}&bulan=${bulan}&tahun=${tahun}`)
          }
          className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {jadwal.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-400 md:col-span-2">
            Tidak ada jadwal mengajar pada hari {hari}.
          </Card>
        )}
        {jadwal.map((j) => (
          <Card key={j.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <Badge variant="secondary">{j.sesi}</Badge>
                <h3 className="font-semibold text-sm mt-1 truncate">{j.nama}</h3>
                <p className="text-xs text-slate-400">
                  {j.kitab} • Honor {formatRupiah(j.honorDefault)}
                </p>
              </div>

              {j.sudahAbsen ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant={j.status === "hadir" ? "success" : "destructive"}>
                    {j.status === "hadir" ? "Hadir" : "Tidak Hadir"}
                  </Badge>
                  {j.presensiId && isAdmin && (
                    <button
                      onClick={() => handleHapus(j.presensiId!)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                      aria-label="Hapus presensi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                isAdmin && (
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      className="w-24"
                      onClick={() => handleAbsen(j, "hadir")}
                    >
                      Hadir
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="w-24"
                      onClick={() => handleAbsen(j, "tidak_hadir")}
                    >
                      Tidak Hadir
                    </Button>
                  </div>
                )
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={prevBulan}
          className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#3D7ABA]"
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <p className="text-sm font-bold text-slate-700 capitalize">{namaBulan}</p>
        <button
          type="button"
          onClick={nextBulan}
          className="bg-white border border-slate-200 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#3D7ABA]"
          aria-label="Bulan berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <Card className="px-4 py-2.5">
        <h3 className="text-sm font-bold text-slate-700 mb-3">
          Rekap Honor Ustadz
        </h3>
        {rekap.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">
            Belum ada presensi pada bulan ini.
          </p>
        ) : (
          <div className="space-y-2">
            {rekap.map((r) => (
              <div
                key={r.niu}
                className="flex items-center justify-between text-xs border-b border-slate-100 pb-2 last:border-0"
              >
                <div>
                  <p className="font-semibold text-slate-700">{r.nama}</p>
                  <p className="text-slate-400">
                    Hadir: {r.totalHadir} • Absen: {r.totalTidak}
                  </p>
                </div>
                <span className="font-bold font-mono text-[#3D7ABA]">
                  {formatRupiah(r.totalHonor)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
