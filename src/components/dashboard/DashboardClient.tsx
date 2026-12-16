"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import type { AppUser } from "@/components/layout/AppShell";

export interface DashboardStats {
  totalSantri: number;
  santriPutra: number;
  santriPutri: number;
  totalUstadz: number;
  totalBelumBayar: number;
  totalSudahBayar: number;
  totalUser: number;
  userAktif: number;
  kunjunganHariIni: number;
  totalKunjungan: number;
}

export interface ActivityItem {
  teks: string;
  waktu: string;
}

export interface GrafikPresensiItem {
  hari: string;
  hadir: number;
  izin: number;
  tidak: number;
}

export interface GrafikTahfidzItem {
  hari: string;
  setoran: number;
}

export default function DashboardClient({
  user,
  stats,
  aktivitas,
  grafikPresensi,
  grafikTahfidz,
}: {
  user: AppUser;
  stats: DashboardStats;
  aktivitas: ActivityItem[];
  grafikPresensi: GrafikPresensiItem[];
  grafikTahfidz: GrafikTahfidzItem[];
}) {
  const [time, setTime] = useState<Date | null>(null);
  const [hijri, setHijri] = useState("");

  const nama =
    user.role === "admin"
      ? "Admin Pondok"
      : user.santri?.namaLengkap || user.ustadz?.namaLengkap || user.username;

  useEffect(() => {
    const init = setTimeout(() => setTime(new Date()), 0);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => {
      clearTimeout(init);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const now = new Date();
    const today = `${String(now.getDate()).padStart(2, "0")}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${now.getFullYear()}`;
    fetch(`https://api.aladhan.com/v1/gToH?date=${today}`)
      .then((res) => res.json())
      .then((data) => {
        const h = data.data?.hijri;
        if (h) setHijri(`${h.day} ${h.month.en} ${h.year}`);
      })
      .catch(() => setHijri(""));
  }, []);

  const statCards = [
    { label: "Total Santri", value: stats.totalSantri, color: "text-[#3D7ABA]" },
    { label: "Total Ustadz", value: stats.totalUstadz, color: "text-[#20B5E8]" },
    { label: "Santri Putra", value: stats.santriPutra, color: "text-blue-500" },
    { label: "Santri Putri", value: stats.santriPutri, color: "text-pink-500" },
    { label: "Belum Bayar", value: stats.totalBelumBayar, color: "text-amber-500" },
    { label: "Sudah Lunas", value: stats.totalSudahBayar, color: "text-emerald-600" },
    { label: "User Aktif", value: stats.userAktif, color: "text-emerald-500" },
    { label: "Total User", value: stats.totalUser, color: "text-slate-700" },
    { label: "Kunjungan Hari Ini", value: stats.kunjunganHariIni, color: "text-indigo-500" },
    { label: "Total Kunjungan", value: stats.totalKunjungan, color: "text-violet-500" },
  ];

  const showGrafik = user.role === "admin" || user.role === "ustadz";

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] px-4 py-3 text-white shadow-lg">
        <div>
          <h1 className="text-lg font-bold">Assalamu&apos;alaikum, {nama}</h1>
          <p className="text-xs text-white/75 mt-0.5">
            Selamat datang di Al-Amanah Mobile
          </p>
          <p className="text-xs text-white/60 mt-0.5 capitalize">{user.role}</p>
        </div>
        <div className="mt-2.5 pt-2 border-t border-white/20 flex items-start justify-between gap-3 text-xs text-white/85">
          <div className="space-y-0.5 min-w-0">
            <p>
              {time
                ? time.toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : ""}
            </p>
            {hijri && <p>{hijri} H</p>}
          </div>
          <p className="shrink-0">
            {time
              ? `${time.toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })} WIB`
              : "--:--:-- WIB"}
          </p>
        </div>
      </div>

      {user.role === "admin" && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {statCards.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
            >
              <Card className="px-3.5 py-2.5 rounded-2xl">
                <p className="text-[11px] text-slate-400">{item.label}</p>
                <p className={`mt-1 text-lg font-bold ${item.color}`}>
                  {item.value}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {user.role === "santri" && user.santri && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="px-4 py-2.5">
            <p className="text-xs text-slate-400">NIS Santri</p>
            <p className="text-lg font-bold text-[#3D7ABA] mt-1">
              {user.santri.nis}
            </p>
          </Card>
          <Card className="px-4 py-2.5">
            <p className="text-xs text-slate-400">Poin Kedisiplinan</p>
            <p className="text-lg font-bold text-emerald-600 mt-1">
              {user.santri.poinKedisiplinan}
            </p>
          </Card>
        </div>
      )}

      {showGrafik && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="px-4 py-2.5">
            <h2 className="text-sm font-bold text-slate-700 mb-2">
              Presensi Santri Minggu Ini
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={grafikPresensi}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="hari" tick={{ fontSize: 11 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="hadir" name="Hadir" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="izin" name="Izin" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="tidak" name="Tidak Hadir" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="px-4 py-2.5">
            <h2 className="text-sm font-bold text-slate-700 mb-2">
              Setoran Tahfidz Minggu Ini
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={grafikTahfidz}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gradientTahfidz" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3D7ABA" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#3D7ABA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="hari" tick={{ fontSize: 11 }} />
                <YAxis hide domain={[0, (dataMax: number) => Math.max(4, dataMax * 1.2)]} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Area
                  type="natural"
                  dataKey="setoran"
                  name="Setoran"
                  stroke="#3D7ABA"
                  strokeWidth={2}
                  fill="url(#gradientTahfidz)"
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      <Card className="p-4">
        <h3 className="text-sm font-bold text-slate-700 mb-3">
          Aktivitas Terbaru
        </h3>
        {aktivitas.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Belum ada aktivitas tercatat.
          </p>
        ) : (
          <div className="space-y-2">
            {aktivitas.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs border-b border-slate-50 pb-2 last:border-0 last:pb-0"
              >
                <span className="text-slate-600">{a.teks}</span>
                <span className="text-slate-400 shrink-0 ml-3">{a.waktu}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
