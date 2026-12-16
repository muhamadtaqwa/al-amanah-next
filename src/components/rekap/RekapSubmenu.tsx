"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  {
    label: "Santri",
    path: "/rekap/santri",
    bg: "bg-[#3D7ABA]/10",
    text: "text-[#3D7ABA]",
  },
  {
    label: "SPP",
    path: "/rekap/spp",
    bg: "bg-[#20B5E8]/10",
    text: "text-[#20B5E8]",
  },
  {
    label: "Kitab",
    path: "/rekap/kitab",
    bg: "bg-orange-50",
    text: "text-orange-600",
  },
  {
    label: "Kas",
    path: "/rekap/kas",
    bg: "bg-pink-50",
    text: "text-pink-600",
  },
  {
    label: "Anjem",
    path: "/rekap/anjem",
    bg: "bg-purple-50",
    text: "text-purple-600",
  },
];

export default function RekapSubmenu() {
  const pathname = usePathname();

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-slate-400 uppercase">
        Pilih jenis rekap
      </p>
      <div className="grid grid-cols-5 gap-2">
        {MENU.map((m) => {
          const active = pathname === m.path;
          return (
            <Link
              key={m.path}
              href={m.path}
              className={`${m.bg} rounded-2xl p-3 text-center active:scale-[0.98] transition-all hover:shadow-md ${
                active ? "ring-2 ring-[#3D7ABA]" : ""
              }`}
            >
              <span className={`font-semibold text-[11px] ${m.text}`}>
                {m.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
