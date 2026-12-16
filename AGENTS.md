# AGENTS.md — Al-Amanah Mobile (Next.js Edition)

Panduan arsitektur, konvensi kode, dan roadmap pengembangan untuk proyek **Al-Amanah Mobile** versi Next.js di `E:\Codingku\al-amanah-next` (cloning dari proyek Laravel di `c:\xampp\htdocs\al-amanah`).

---

## 1. Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, `src/` directory, Turbopack)
- **Database & ORM:** MariaDB (`al_amanah_next` di `127.0.0.1:3306`) + Prisma 6 (`@prisma/client`)
- **Validasi:** Zod (`src/lib/validations.ts`)
- **Autentikasi:** JWT Cookie (`al_amanah_session`) via `jose` + `bcryptjs` (`src/lib/auth.ts`, `src/middleware.ts`)
- **Styling & UI:** Tailwind CSS 4 + komponen bergaya shadcn/ui berbasis Radix UI (`src/components/ui/`)
- **Ikon, Animasi & Notifikasi:** `lucide-react`, `framer-motion`, `sonner`

---

## 2. Struktur Direktori

```text
E:\Codingku\al-amanah-next\
├── prisma/
│   ├── schema.prisma          # 21 model tabel MariaDB (sinkron dengan skema Al-Amanah)
│   └── seed.ts                # Seeder akun awal & data referensi
├── public/
│   ├── images/                # Logo & aset gambar statis
│   └── icon-amanah.png
├── src/
│   ├── app/
│   │   ├── api/               # Route Handlers (REST JSON API + validasi Zod)
│   │   ├── login/page.tsx     # Halaman login publik
│   │   ├── santri/page.tsx    # Halaman Data Santri (Server Component)
│   │   ├── ustadz/page.tsx    # Halaman Data Ustadz (Server Component)
│   │   ├── layout.tsx         # Root layout (Poppins font + Sonner Toaster)
│   │   ├── globals.css        # Tailwind CSS v4 & variabel tema
│   │   └── page.tsx           # Dashboard utama
│   ├── components/
│   │   ├── ui/                # Primitif UI (button, card, dialog, input, label, badge)
│   │   ├── layout/AppShell.tsx# Sidebar desktop, mobile drawer, floating bottom nav
│   │   ├── dashboard/         # Client component Dashboard
│   │   ├── santri/            # Client component Santri CRUD
│   │   └── ustadz/            # Client component Ustadz CRUD
│   ├── lib/
│   │   ├── auth.ts            # Sign/verify JWT & getSessionUser()
│   │   ├── prisma.ts          # PrismaClient singleton
│   │   ├── utils.ts           # cn(), formatRupiah()
│   │   └── validations.ts     # Skema Zod
│   └── middleware.ts          # Proteksi rute & redirect ke /login
└── next.config.ts
```

---

## 3. Konvensi & Aturan Pengembangan

### Design System & UI
- **Palette:** Background `#EEF8FD`, aksen gradien utama `from-[#3D7ABA] to-[#20B5E8]`, border kartu `border-sky-100`.
- **Komponen:** Gunakan primitif dari `src/components/ui/` dan `lucide-react` untuk ikon. Gunakan `framer-motion` untuk transisi halus halaman, drawer, dan daftar kartu.
- **Feedback:** Gunakan `toast.success()` / `toast.error()` dari `sonner` pada setiap aksi mutasi.
- **Responsif Mobile:** Pastikan form/input di dalam flex container memakai `min-w-0` dan tombol memakai `shrink-0` agar tidak overflow di layar HP.

### Backend, API & Keamanan
- **Auth & Role Check:** Setiap Server Component halaman privat dan API Route wajib memanggil `getSessionUser()` serta memeriksa role (`admin`, `ustadz`, `santri`) atau NIS khusus (misal bendahara `PA01`, `PA07`, `PI02` atau penyimak tahfidz).
- **Validasi Zod:** Semua body `POST` / `PUT` di API Route wajib divalidasi dengan `safeParse()` dari `src/lib/validations.ts`.
- **Transaksi Atomik:** Mutasi lintas tabel (seperti pembuatan `User` + `Santri`/`Ustadz`, atau pelunasan `Pembayaran` + `Cashflow`) wajib dibungkus dalam `prisma.$transaction(...)`.
- **Anti N+1 Query:** Selalu gunakan `include`, `groupBy`, `count`, atau batch query (`where: { in: ... }`), jangan pernah mengeksekusi query Prisma di dalam `.map()` / `for` loop.
- **Next.js 16 Note:** `cacheComponents` tidak diaktifkan di `next.config.ts` agar semua halaman terautentikasi berjalan dinamis tanpa konflik prerender.

---

## 4. Roadmap Cloning Modul

### ✅ Tahap 1 — Pondasi & Data Master Inti (Selesai)
- [x] Setup Next.js + TypeScript + Tailwind CSS 4 + Radix/shadcn + Framer Motion + Zod
- [x] Prisma schema MariaDB (21 model) & seeder akun default (`admin`, `U01`, `PA01`, `PI01`)
- [x] Autentikasi JWT Cookie (`login`, `logout`, `middleware.ts`)
- [x] `AppShell` (sidebar collapsible, mobile drawer, floating bottom nav per role)
- [x] Dashboard (statistik live, jam real-time, tanggal Hijriah, feed login)
- [x] Data Master **Santri** & **Ustadz** (CRUD + auto NIS/NIU + auto akun)

### ⏳ Tahap 2 — Keuangan & Kegiatan (Dalam Pengerjaan)
- [x] **Pembayaran** (`/pembayaran`): tagihan satuan, generate massal, cicilan, lunasi, verifikasi bukti
- [x] **Tagihan Santri** (`/tagihan`): lihat tagihan & upload bukti transfer
- [x] **Cashflow** (`/cashflow`): 9 kategori kas (termasuk Mesin Cuci Putra & Putri), saldo bulan lalu, cetak laporan
- [x] **Rekap Keuangan** (`/rekap`): ringkasan per kategori & per santri
- [x] **Presensi Santri & Ustadz** (`/presensi-santri`, `/presensi`), **QR Code**, **Izin Santri** (`/izin-santri`)
- [x] **Program Tahfidz** (`/tahfidz`): setoran terbaru + rekap setoran bulanan
- [x] **Buku Haid** (`/haid`)
- [x] **Timeline** (`/timeline`)

### ✅ Tahap 3 — PSB, Administrasi & Ibadah (Selesai)
- [x] **PSB Publik & Admin** (`/psb`, `/psb/cek`, `/psb/verifikasi`)
- [x] **Administrasi:** Surat (`/surat`), Pinjam Gedung (`/pinjam-gedung`), Inventaris (`/inventaris`), Kotak Aspirasi (`/aspirasi`), Profil (`/profil`)
- [x] **Ibadah:** Al-Qur'an Digital (`/al-quran`), Kitab Maulid (`/maulid`), Jadwal Sholat (`/jadwal-sholat`)

---

## 5. Perintah Penting

```powershell
# Jalankan server development
npm run dev

# Cek tipe TypeScript & build produksi
npx tsc --noEmit
npm run build

# Sinkronisasi schema ke MariaDB & jalankan seeder
npx prisma db push
npx tsx prisma/seed.ts
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
