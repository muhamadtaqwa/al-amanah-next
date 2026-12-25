"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Home,
  GraduationCap,
  Users,
  Wallet,
  TrendingUp,
  ClipboardList,
  ClipboardCheck,
  BookMarked,
  QrCode,
  CalendarDays,
  User,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChartBar,
  FileText,
  CalendarHeart,
  FileCheck,
  FileSignature,
  CloudSun,
  BookOpenText,
  BookOpen,
  Mail,
  Building,
  Box,
  MessageSquareQuote,
  Sun,
  Moon,
  FileDown,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export interface AppUser {
  id: number;
  username: string;
  role: string;
  santri?: {
    id: number;
    nis: string;
    namaLengkap: string;
    jenisKelamin: string;
    poinKedisiplinan: number;
  } | null;
  ustadz?: {
    id: number;
    niu: string;
    namaLengkap: string;
  } | null;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
}

const MENU_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard", path: "/", icon: Home, roles: ["admin", "ustadz", "santri"] },
      { label: "Jadwal Sholat", path: "/jadwal-sholat", icon: CloudSun, roles: ["ustadz", "santri"] },
      { label: "Al-Qur'an", path: "/al-quran", icon: BookOpenText, roles: ["ustadz", "santri"] },
      { label: "Kitab Maulid", path: "/maulid", icon: BookOpen, roles: ["ustadz", "santri"] },
      { label: "Timeline", path: "/timeline", icon: CalendarDays, roles: ["admin", "ustadz", "santri"] },
      { label: "QR Code", path: "/qr", icon: QrCode, roles: ["admin", "ustadz", "santri"] },
    ],
  },
  {
    title: "Kegiatan",
    items: [
      { label: "Presensi Ustadz", path: "/presensi", icon: ClipboardList, roles: ["admin", "ustadz"] },
      { label: "Presensi Santri", path: "/presensi-santri", icon: ClipboardCheck, roles: ["admin", "ustadz"] },
      { label: "Program Tahfidz", path: "/tahfidz", icon: BookMarked, roles: ["admin", "ustadz", "santri"] },
      { label: "E-Rapor", path: "/eraport", icon: FileText, roles: ["admin", "ustadz", "santri"] },
      { label: "Buku Haid", path: "/haid", icon: CalendarHeart, roles: ["admin", "santri"] },
      { label: "Izin Santri", path: "/izin-santri", icon: FileCheck, roles: ["santri"] },
      { label: "Liburan", path: "/liburan", icon: CalendarDays, roles: ["admin", "ustadz", "santri"] },
    ],
  },
  {
    title: "Administrasi",
    items: [
      { label: "Santri", path: "/santri", icon: GraduationCap, roles: ["admin"] },
      { label: "Ustadz", path: "/ustadz", icon: Users, roles: ["admin"] },
      { label: "PSB Verifikasi", path: "/psb/verifikasi", icon: FileSignature, roles: ["admin"] },
      { label: "Pembayaran", path: "/pembayaran", icon: Wallet, roles: ["admin"] },
      { label: "Cashflow", path: "/cashflow", icon: TrendingUp, roles: ["admin", "ustadz", "santri"] },
      { label: "Rekap", path: "/rekap", icon: ChartBar, roles: ["admin"] },
      { label: "Tagihan", path: "/tagihan", icon: FileText, roles: ["santri"] },
      { label: "Surat", path: "/surat", icon: Mail, roles: ["admin"] },
      { label: "Pinjam Gedung", path: "/pinjam-gedung", icon: Building, roles: ["admin"] },
      { label: "Inventaris", path: "/inventaris", icon: Box, roles: ["admin"] },
      { label: "Kotak Aspirasi", path: "/aspirasi", icon: MessageSquareQuote, roles: ["admin", "santri"] },
      { label: "Export EMIS", path: "/export", icon: FileDown, roles: ["admin"] },
      { label: "Profil", path: "/profil", icon: User, roles: ["admin", "ustadz", "santri"] },
    ],
  },
];

export default function AppShell({
  user,
  children,
}: {
  user: AppUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const profil = user.ustadz || user.santri;
  const displayName =
    user.role === "admin" ? "Admin Pondok" : profil?.namaLengkap || user.username;
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Berhasil keluar.");
    router.push("/login");
    router.refresh();
  };

  const filterItems = (items: NavItem[]) =>
    items.filter((item) => item.roles.includes(user.role));

  const bottomNav =
    user.role === "admin"
      ? [
          { label: "Beranda", path: "/", icon: Home },
          { label: "Santri", path: "/santri", icon: GraduationCap },
          { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
          { label: "Ustadz", path: "/ustadz", icon: Users },
          { label: "Cashflow", path: "/cashflow", icon: ChartBar },
        ]
      : user.role === "ustadz"
      ? [
          { label: "Beranda", path: "/", icon: Home },
          { label: "Timeline", path: "/timeline", icon: CalendarDays },
          { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
          { label: "Presensi", path: "/presensi", icon: ClipboardList },
          { label: "Tahfidz", path: "/tahfidz", icon: BookMarked },
        ]
      : [
          { label: "Beranda", path: "/", icon: Home },
          { label: "Timeline", path: "/timeline", icon: CalendarDays },
          { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
          { label: "Tagihan", path: "/tagihan", icon: FileText },
          { label: "Tahfidz", path: "/tahfidz", icon: BookMarked },
        ];

  return (
    <div className="min-h-screen bg-[#EEF8FD]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 left-0 bottom-0 bg-white shadow-xl z-30 border-r border-sky-100 transition-all duration-300 ${
          collapsed ? "w-14" : "w-60"
        }`}
      >
        <div
          className={`relative flex items-center py-2 border-b border-slate-100 min-h-[45px] ${
            collapsed ? "justify-center px-1.5" : "justify-start px-2.5"
          }`}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="relative z-10 text-slate-400 hover:text-[#3D7ABA] px-2.5 py-1 rounded-xl hover:bg-sky-50 transition flex items-center justify-center"
            title={collapsed ? "Perluas sidebar" : "Kecilkan sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <PanelLeftClose className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
          {!collapsed && (
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center pointer-events-none">
              <Image
                src="/images/logo-alamanah.webp"
                alt="Logo"
                width={112}
                height={28}
                className="h-7 w-auto object-contain"
              />
            </div>
          )}
        </div>

        <nav className={`flex-1 overflow-y-auto py-1.5 space-y-1.5 ${collapsed ? "px-1.5" : "px-2.5"}`}>
          {MENU_SECTIONS.map((section) => {
            const visible = filterItems(section.items);
            if (visible.length === 0) return null;
            return (
              <div key={section.title}>
                {!collapsed && (
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 px-2.5 mb-0.5">
                    {section.title}
                  </p>
                )}
                <div className="space-y-0.5">
                  {visible.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        href={item.path}
                        className={`flex items-center gap-2.5 px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                          active
                            ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-sm"
                            : "text-slate-600 hover:bg-sky-50 hover:text-[#3D7ABA]"
                        } ${collapsed ? "justify-center" : ""}`}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className={`py-1.5 border-t border-slate-100 space-y-0.5 ${collapsed ? "px-1.5" : "px-2.5"}`}>
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1 rounded-xl text-xs font-semibold text-slate-600 hover:bg-sky-50 hover:text-[#3D7ABA] transition ${
              collapsed ? "justify-center" : ""
            }`}
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
          >
            {theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 shrink-0 text-white" />
            ) : (
              <Moon className="w-3.5 h-3.5 shrink-0" />
            )}
            {!collapsed && (
              <span>{theme === "dark" ? "Mode Terang" : "Mode Gelap"}</span>
            )}
          </button>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 transition ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/50"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-72 h-full bg-white shadow-2xl rounded-r-3xl flex flex-col px-4 py-3"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white flex items-center justify-center font-bold text-sm">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-slate-400 capitalize">
                      {user.role}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-1.5 space-y-1.5">
                {MENU_SECTIONS.map((section) => {
                  const visible = filterItems(section.items);
                  if (visible.length === 0) return null;
                  return (
                    <div key={section.title}>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-0.5">
                        {section.title}
                      </p>
                      <div className="space-y-0">
                        {visible.map((item) => {
                          const Icon = item.icon;
                          const active = pathname === item.path;
                          return (
                            <Link
                              key={item.path}
                              href={item.path}
                              onClick={() => setSidebarOpen(false)}
                              className={`flex items-center gap-3 px-3 py-1.5 rounded-2xl text-xs font-semibold transition ${
                                active
                                  ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-md"
                                  : "text-slate-600 hover:bg-sky-50"
                              }`}
                            >
                              <Icon className="w-4 h-4 shrink-0" />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1">
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-sky-50"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4 text-white" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                  <span>{theme === "dark" ? "Mode Terang" : "Mode Gelap"}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-semibold text-red-500 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div
        className={`pb-24 md:pb-8 transition-all duration-300 ${
          collapsed ? "md:ml-14" : "md:ml-60"
        }`}
      >
        {/* Mobile Top Bar */}
        <header className="md:hidden bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 transition hover:opacity-80 active:scale-95"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold tracking-tight">
            Al-Amanah Mobile
          </span>
          <button
            onClick={toggleTheme}
            className="p-1.5 transition hover:opacity-80 active:scale-95"
            aria-label={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-white" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>
        </header>

        <main className="p-4 md:p-6 max-w-6xl mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Floating Bottom Nav */}
      <nav className="fixed bottom-3 left-4 right-4 bg-white/95 backdrop-blur-xl rounded-full shadow-2xl border border-sky-100 z-30 md:hidden px-2 py-1.5">
        <div className="grid grid-cols-5 items-center">
          {bottomNav.map((b) => {
            const Icon = b.icon;
            const active = pathname === b.path;
            if (b.isCenter) {
              return (
                <Link
                  key={b.path}
                  href={b.path}
                  className="flex flex-col items-center -mt-6"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white flex items-center justify-center shadow-lg border-4 border-[#EEF8FD]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-[#3D7ABA] mt-0.5">
                    {b.label}
                  </span>
                </Link>
              );
            }
            return (
              <Link
                key={b.path}
                href={b.path}
                className={`flex flex-col items-center py-1 ${
                  active ? "text-[#3D7ABA]" : "text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-medium mt-0.5">{b.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
