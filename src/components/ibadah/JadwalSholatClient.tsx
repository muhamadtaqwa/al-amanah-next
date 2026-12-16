"use client";

import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function JadwalSholatClient() {
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [kota, setKota] = useState("Semarang");

  useEffect(() => {
    fetch(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(kota)}&country=Indonesia&method=20`
    )
      .then((r) => r.json())
      .then((d) => setTimings(d.data?.timings || null))
      .catch(() => setTimings(null));
  }, [kota]);

  const list = [
    { key: "Imsak", label: "Imsak" },
    { key: "Fajr", label: "Subuh" },
    { key: "Sunrise", label: "Terbit" },
    { key: "Dhuhr", label: "Dzuhur" },
    { key: "Asr", label: "Ashar" },
    { key: "Maghrib", label: "Maghrib" },
    { key: "Isha", label: "Isya" },
  ];

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-[#3D7ABA]" />
          Jadwal Sholat
        </h2>
        <select
          value={kota}
          onChange={(e) => setKota(e.target.value)}
          className="h-9 rounded-2xl border border-slate-200 bg-white px-3 text-xs font-semibold"
        >
          <option value="Semarang">Semarang</option>
          <option value="Yogyakarta">Yogyakarta</option>
          <option value="Surabaya">Surabaya</option>
          <option value="Jakarta">Jakarta</option>
        </select>
      </div>

      <Card className="px-4 py-2 divide-y divide-slate-100">
        {!timings ? (
          <p className="text-xs text-slate-400 text-center py-8">
            Memuat jadwal sholat...
          </p>
        ) : (
          list.map((item) => (
            <div key={item.key} className="flex items-center justify-between py-3">
              <span className="text-sm font-semibold text-slate-700">
                {item.label}
              </span>
              <span className="text-sm font-bold font-mono text-[#3D7ABA]">
                {timings[item.key]?.slice(0, 5)} WIB
              </span>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
