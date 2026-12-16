"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CloudSun, MapPin, Bell, BellOff, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type AdzanKey = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";

interface NotifPrefs {
  subuh: boolean;
  dzuhur: boolean;
  ashar: boolean;
  maghrib: boolean;
  isya: boolean;
}

export default function JadwalSholatClient({
  initialLatitude,
  initialLongitude,
  initialNotif,
}: {
  initialLatitude: number | null;
  initialLongitude: number | null;
  initialNotif: NotifPrefs;
}) {
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [kota, setKota] = useState("Semarang");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    initialLatitude !== null && initialLongitude !== null
      ? { lat: initialLatitude, lng: initialLongitude }
      : null
  );
  const [detecting, setDetecting] = useState(false);
  const [notif, setNotif] = useState<NotifPrefs>(initialNotif);

  useEffect(() => {
    const url = coords
      ? `https://api.aladhan.com/v1/timings?latitude=${coords.lat}&longitude=${coords.lng}&method=20`
      : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(kota)}&country=Indonesia&method=20`;

    fetch(url)
      .then((r) => r.json())
      .then((d) => setTimings(d.data?.timings || null))
      .catch(() => setTimings(null));
  }, [kota, coords]);

  const handleDeteksiLokasi = () => {
    if (!navigator.geolocation) {
      toast.error("Browser tidak mendukung geolokasi.");
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latitude = Number(pos.coords.latitude.toFixed(6));
        const longitude = Number(pos.coords.longitude.toFixed(6));
        try {
          const res = await fetch("/api/simpan-lokasi", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude, longitude }),
          });
          if (!res.ok) {
            const json = await res.json();
            toast.error(json.message || "Gagal menyimpan lokasi.");
            return;
          }
          setCoords({ lat: latitude, lng: longitude });
          toast.success("Lokasi GPS tersimpan!");
        } catch {
          toast.error("Gagal menghubungi server.");
        } finally {
          setDetecting(false);
        }
      },
      () => {
        toast.error("Izin lokasi ditolak atau gagal mendeteksi GPS.");
        setDetecting(false);
      }
    );
  };

  const handleToggleNotif = async (key: AdzanKey) => {
    const nextValue = !notif[key];
    setNotif((prev) => ({ ...prev, [key]: nextValue }));

    try {
      const res = await fetch("/api/simpan-notif-adzan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: nextValue }),
      });
      if (!res.ok) {
        setNotif((prev) => ({ ...prev, [key]: !nextValue }));
        toast.error("Gagal menyimpan preferensi notifikasi.");
        return;
      }
      toast.success(
        `Pengingat ${key} ${nextValue ? "diaktifkan" : "dinonaktifkan"}.`
      );
    } catch {
      setNotif((prev) => ({ ...prev, [key]: !nextValue }));
      toast.error("Gagal menyimpan preferensi notifikasi.");
    }
  };

  const list: { key: string; label: string; notifKey?: AdzanKey }[] = [
    { key: "Imsak", label: "Imsak" },
    { key: "Fajr", label: "Subuh", notifKey: "subuh" },
    { key: "Sunrise", label: "Terbit" },
    { key: "Dhuhr", label: "Dzuhur", notifKey: "dzuhur" },
    { key: "Asr", label: "Ashar", notifKey: "ashar" },
    { key: "Maghrib", label: "Maghrib", notifKey: "maghrib" },
    { key: "Isha", label: "Isya", notifKey: "isya" },
  ];

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-[#3D7ABA]" />
          Jadwal Sholat
        </h2>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleDeteksiLokasi}
            disabled={detecting}
            className="h-9 rounded-2xl text-xs shrink-0"
          >
            {detecting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#3D7ABA]" />
            )}
            {coords ? "Perbarui GPS" : "Gunakan GPS"}
          </Button>
          <select
            value={kota}
            onChange={(e) => {
              setCoords(null);
              setKota(e.target.value);
            }}
            className="h-9 rounded-2xl border border-slate-200 bg-white px-3 text-xs font-semibold"
          >
            <option value="Semarang">Semarang</option>
            <option value="Yogyakarta">Yogyakarta</option>
            <option value="Surabaya">Surabaya</option>
            <option value="Jakarta">Jakarta</option>
          </select>
        </div>
      </div>

      {coords && (
        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          Menggunakan koordinat tersimpan ({coords.lat}, {coords.lng})
        </p>
      )}

      <Card className="px-4 py-2 divide-y divide-slate-100">
        {!timings ? (
          <p className="text-xs text-slate-400 text-center py-8">
            Memuat jadwal sholat...
          </p>
        ) : (
          list.map((item) => (
            <div key={item.key} className="flex items-center justify-between py-3 gap-2">
              <span className="text-sm font-semibold text-slate-700">
                {item.label}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold font-mono text-[#3D7ABA]">
                  {timings[item.key]}
                </span>
                {item.notifKey && (
                  <button
                    type="button"
                    onClick={() => handleToggleNotif(item.notifKey!)}
                    aria-label={`Notifikasi ${item.label}`}
                    title={
                      notif[item.notifKey]
                        ? `Matikan pengingat ${item.label}`
                        : `Aktifkan pengingat ${item.label}`
                    }
                    className={`p-1.5 rounded-xl transition ${
                      notif[item.notifKey]
                        ? "bg-sky-100 text-[#3D7ABA]"
                        : "bg-slate-100 text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {notif[item.notifKey] ? (
                      <Bell className="w-4 h-4" />
                    ) : (
                      <BellOff className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
