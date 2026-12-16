"use client";

import { useState } from "react";
import { BookOpenText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ALL_SURAT_OPTIONS } from "@/lib/tahfidz";

interface AyatItem {
  nomorAyat: number;
  teksArab: string;
  teksIndonesia: string;
}

export default function AlQuranClient() {
  const [search, setSearch] = useState("");
  const [selectedSurah, setSelectedSurah] = useState<{ id: number; nama: string } | null>(null);
  const [ayatList, setAyatList] = useState<AyatItem[]>([]);
  const [loading, setLoading] = useState(false);

  const filtered = ALL_SURAT_OPTIONS.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id) === search.trim()
  );

  const openSurah = async (surah: { id: number; nama: string }) => {
    setSelectedSurah(surah);
    setLoading(true);
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${surah.id}`);
      const json = await res.json();
      setAyatList(json.data?.ayat || []);
    } catch {
      setAyatList([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <BookOpenText className="w-5 h-5 text-[#3D7ABA]" />
          {selectedSurah ? `${selectedSurah.id}. ${selectedSurah.nama}` : "Al-Qur'an Digital"}
        </h2>
        {selectedSurah && (
          <button
            onClick={() => setSelectedSurah(null)}
            className="text-xs font-semibold text-[#3D7ABA] hover:underline"
          >
            Kembali ke Daftar Surah
          </button>
        )}
      </div>

      {!selectedSurah ? (
        <>
          <Input
            placeholder="Cari surah (contoh: Yasin, Al-Mulk, 36)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {filtered.map((s) => (
              <Card
                key={s.id}
                onClick={() => openSurah(s)}
                className="p-3.5 cursor-pointer hover:border-[#20B5E8] transition flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-sky-50 text-[#3D7ABA] font-bold text-xs flex items-center justify-center shrink-0">
                  {s.id}
                </div>
                <span className="font-semibold text-sm text-slate-700">{s.nama}</span>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {loading ? (
            <Card className="p-8 text-center text-sm text-slate-400">
              Memuat ayat...
            </Card>
          ) : (
            ayatList.map((a) => (
              <Card key={a.nomorAyat} className="px-4 py-2.5 space-y-1.5">
                <div className="flex justify-between items-start gap-3">
                  <span className="text-xs font-bold bg-sky-50 text-[#3D7ABA] px-2.5 py-1 rounded-full shrink-0">
                    {a.nomorAyat}
                  </span>
                  <p className="text-xl leading-loose text-right font-serif text-slate-800">
                    {a.teksArab}
                  </p>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {a.teksIndonesia}
                </p>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
