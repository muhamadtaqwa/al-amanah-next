import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const NAMA_PUTRA = [
  "Muhammad Iflahul Abid",
  "Ahmad Fauzan Hakim",
  "Zainul Arifin",
  "M. Ridwan Kamil",
  "Rizky Pratama Putra",
  "Fajar Shodiq",
  "Hafizh Al-Mubarok",
  "Ilham Maulana",
  "Bagas Saputra",
  "Naufal Azizi",
];

const NAMA_PUTRI = [
  "Aisyah Nur Rahma",
  "Fatimah Az-Zahra",
  "Siti Khadijah",
  "Nadia Putri Lestari",
  "Zahra Aulia Rahmah",
  "Salma Salsabila",
  "Hana Mardiyah",
  "Rina Oktaviani",
  "Dina Amalia",
  "Kholifah Nuraini",
];

const PRODI_LIST = [
  "S1 Pendidikan Agama Islam",
  "S1 Ilmu Al-Qur'an dan Tafsir",
  "S1 Hukum Keluarga Islam",
  "S1 Ekonomi Syariah",
  "S1 Manajemen",
  "S1 Teknologi Informasi",
  "S1 Psikologi",
];

const NAMA_USTADZ = [
  { nama: "Ust. Ahmad Fauzi", pend: "S1 PAI", kepeg: "Tetap", jk: "laki-laki" },
  { nama: "Ust. Abdurrahman Wahid", pend: "S2 IAT", kepeg: "Tetap", jk: "laki-laki" },
  { nama: "Ust. Syamsul Ma'arif", pend: "S1 PBA", kepeg: "Tetap", jk: "laki-laki" },
  { nama: "Ust. Luqman Hakim", pend: "S1 HKI", kepeg: "Tidak Tetap", jk: "laki-laki" },
  { nama: "Ustzh. Siti Maryam", pend: "S1 PAI", kepeg: "Tetap", jk: "perempuan" },
  { nama: "Ustzh. Aminah Zuhroh", pend: "S2 PAI", kepeg: "Tetap", jk: "perempuan" },
  { nama: "Ust. Miftahul Huda", pend: "S1 Tafsir", kepeg: "Tidak Tetap", jk: "laki-laki" },
  { nama: "Ustzh. Nurul Hidayah", pend: "S1 PGMI", kepeg: "Tetap", jk: "perempuan" },
];

function dateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const ustadzPassword = await bcrypt.hash("ustadz123", 10);
  const santriPassword = await bcrypt.hash("santri123", 10);

  // Bersihkan data transaksi dummy sebelumnya agar idempotent saat seed ulang
  await prisma.pembayaranDetail.deleteMany();
  await prisma.pembayaran.deleteMany();
  await prisma.cashflow.deleteMany();
  await prisma.presensiSantri.deleteMany();
  await prisma.izinSantri.deleteMany();
  await prisma.presensiUstadz.deleteMany();
  await prisma.jadwalUstadz.deleteMany();
  await prisma.tahfidz.deleteMany();
  await prisma.haidRecord.deleteMany();
  await prisma.aspirasi.deleteMany();
  await prisma.timeline.deleteMany();
  await prisma.inventaris.deleteMany();
  await prisma.pinjamGedung.deleteMany();
  await prisma.letter.deleteMany();
  await prisma.psb.deleteMany();
  await prisma.login.deleteMany();

  // Admin
  const adminUser = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: { username: "admin", password: adminPassword, role: "admin" },
  });

  // 8 Ustadz
  const ustadzRecords: { id: number; niu: string; userId: number }[] = [];
  for (let i = 0; i < NAMA_USTADZ.length; i++) {
    const niu = `U${String(i + 1).padStart(2, "0")}`;
    const uInfo = NAMA_USTADZ[i];
    const uUser = await prisma.user.upsert({
      where: { username: niu },
      update: {},
      create: { username: niu, password: ustadzPassword, role: "ustadz" },
    });
    const ust = await prisma.ustadz.upsert({
      where: { niu },
      update: {
        namaLengkap: uInfo.nama,
        pendidikanTerakhir: uInfo.pend,
        statusKepegawaian: uInfo.kepeg,
        jenisKelamin: uInfo.jk,
      },
      create: {
        userId: uUser.id,
        niu,
        namaLengkap: uInfo.nama,
        jenisKelamin: uInfo.jk,
        pendidikanTerakhir: uInfo.pend,
        status: "aktif",
        statusKepegawaian: uInfo.kepeg,
        nomorHp: `0812345678${String(i + 10)}`,
      },
    });
    ustadzRecords.push({ id: ust.id, niu, userId: uUser.id });
  }

  // 20 Santri (10 Putra + 10 Putri)
  const santriRecords: { id: number; nis: string; nama: string; jk: string; userId: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const nis = `PA${String(i + 1).padStart(2, "0")}`;
    const sUser = await prisma.user.upsert({
      where: { username: nis },
      update: {},
      create: { username: nis, password: santriPassword, role: "santri" },
    });
    const s = await prisma.santri.upsert({
      where: { nis },
      update: { namaLengkap: NAMA_PUTRA[i] },
      create: {
        userId: sUser.id,
        nis,
        nik: `33740101010500${String(i + 1).padStart(2, "0")}`,
        namaLengkap: NAMA_PUTRA[i],
        jenisKelamin: "laki-laki",
        programStudi: PRODI_LIST[i % PRODI_LIST.length],
        angkatan: i < 5 ? "2024" : "2025",
        kamar: `Putra 0${(i % 3) + 1}`,
        nomorHp: `0857123400${String(i + 1).padStart(2, "0")}`,
        status: "aktif",
        poinKedisiplinan: 100 - (i % 3) * 5,
      },
    });
    santriRecords.push({ id: s.id, nis, nama: s.namaLengkap, jk: "laki-laki", userId: sUser.id });
  }

  for (let i = 0; i < 10; i++) {
    const nis = `PI${String(i + 1).padStart(2, "0")}`;
    const sUser = await prisma.user.upsert({
      where: { username: nis },
      update: {},
      create: { username: nis, password: santriPassword, role: "santri" },
    });
    const s = await prisma.santri.upsert({
      where: { nis },
      update: { namaLengkap: NAMA_PUTRI[i] },
      create: {
        userId: sUser.id,
        nis,
        nik: `33740202020500${String(i + 1).padStart(2, "0")}`,
        namaLengkap: NAMA_PUTRI[i],
        jenisKelamin: "perempuan",
        programStudi: PRODI_LIST[(i + 2) % PRODI_LIST.length],
        angkatan: i < 5 ? "2024" : "2025",
        kamar: `Putri 0${(i % 3) + 1}`,
        nomorHp: `0858123400${String(i + 1).padStart(2, "0")}`,
        status: "aktif",
        poinKedisiplinan: 100,
      },
    });
    santriRecords.push({ id: s.id, nis, nama: s.namaLengkap, jk: "perempuan", userId: sUser.id });
  }

  // Jenis Pembayaran & Rekening
  for (const nama of ["SPP", "Kas", "Kitab", "Anjem"]) {
    await prisma.jenisPembayaran.upsert({
      where: { nama },
      update: {},
      create: { nama },
    });
  }

  if ((await prisma.rekeningYayasan.count()) === 0) {
    await prisma.rekeningYayasan.create({
      data: {
        bank: "BRI",
        nomorRekening: "0000-01-000000-50-0",
        atasNama: "Pondok Pesantren Al-Amanah",
      },
    });
  }

  // Jadwal Ustadz & Presensi Ustadz
  const hariList = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const kitabList = ["Ta'lim Muta'allim", "Safinatun Najah", "Riyadhus Shalihin", "Bulughul Maram", "Fathul Qarib", "Alfiyah Ibnu Malik", "Tafsir Jalalain"];
  for (let i = 0; i < 14; i++) {
    await prisma.jadwalUstadz.create({
      data: {
        niu: ustadzRecords[i % ustadzRecords.length].niu,
        hari: hariList[i % 7],
        sesi: i % 2 === 0 ? "Ba'da Subuh" : "Ba'da Maghrib",
        kitab: kitabList[i % kitabList.length],
        honorDefault: 75000 + (i % 3) * 25000,
      },
    });
  }

  for (let d = -10; d <= 0; d++) {
    const tgl = dateOffset(d);
    const ust = ustadzRecords[Math.abs(d) % ustadzRecords.length];
    await prisma.presensiUstadz.create({
      data: {
        niu: ust.niu,
        tanggal: tgl,
        status: d === -4 ? "tidak_hadir" : "hadir",
        honor: d === -4 ? 0 : 100000,
        nip: "admin",
      },
    });
  }

  // Pembayaran (SPP + Kas + Kitab + Anjem) untuk 20 santri
  for (let idx = 0; idx < santriRecords.length; idx++) {
    const s = santriRecords[idx];
    // 1. SPP
    const sppStatus = idx < 10 ? "lunas" : "menunggu";
    const spp = await prisma.pembayaran.create({
      data: {
        nis: s.nis,
        jenis: "SPP",
        namaPembayaran: `Semester Gasal 2026 - ${s.nama}`,
        nominal: 1600000,
        statusVerifikasi: sppStatus,
        tglBayar: sppStatus === "lunas" ? new Date() : null,
      },
    });
    if (sppStatus === "lunas") {
      await prisma.pembayaranDetail.create({
        data: { pembayaranId: spp.id, nominal: 1600000, nip: "admin" },
      });
    } else if (idx < 15) {
      await prisma.pembayaranDetail.create({
        data: { pembayaranId: spp.id, nominal: 600000, nip: "admin" },
      });
    }

    // 2. Kas Bulanan
    const kasLunas = idx % 2 === 0;
    const kas = await prisma.pembayaran.create({
      data: {
        nis: s.nis,
        jenis: "Kas",
        namaPembayaran: `Kas Bulanan - Desember 2026`,
        nominal: 50000,
        statusVerifikasi: kasLunas ? "lunas" : "menunggu",
        tglBayar: kasLunas ? new Date() : null,
      },
    });
    if (kasLunas) {
      await prisma.pembayaranDetail.create({
        data: { pembayaranId: kas.id, nominal: 50000, nip: "admin" },
      });
    }
  }

  // Kitab & Anjem untuk 6 santri
  for (let idx = 0; idx < 6; idx++) {
    const s = santriRecords[idx];
    await prisma.pembayaran.create({
      data: {
        nis: s.nis,
        jenis: idx % 2 === 0 ? "Kitab" : "Anjem",
        namaPembayaran: idx % 2 === 0 ? "Kitab Fathul Qarib" : "Anjem Kampus Desember",
        nominal: idx % 2 === 0 ? 120000 : 150000,
        statusVerifikasi: "menunggu",
      },
    });
  }

  // Cashflow (9 kategori, bulan lalu + bulan ini)
  const now = new Date();
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 15).toISOString().slice(0, 10);
  const categories = [
    "kas_putra",
    "kas_putri",
    "anjem",
    "spp",
    "operasional",
    "tahlil",
    "khotmil",
    "mesin_cuci",
    "mesin_cuci_putri",
  ];

  for (let i = 0; i < categories.length; i++) {
    const kat = categories[i];
    await prisma.cashflow.createMany({
      data: [
        {
          kategori: kat,
          tipe: "pemasukan",
          tanggal: prevMonthDate,
          nominal: 500000 + i * 100000,
          keterangan: `Saldo awal & pemasukan bulan lalu (${kat})`,
        },
        {
          kategori: kat,
          tipe: "pengeluaran",
          tanggal: prevMonthDate,
          nominal: 150000 + i * 25000,
          keterangan: `Belanja kebutuhan rutin bulan lalu`,
        },
        {
          kategori: kat,
          tipe: "pemasukan",
          tanggal: dateOffset(-5),
          nominal: 350000 + i * 50000,
          keterangan: `Setoran iuran & pemasukan minggu ke-1`,
        },
        {
          kategori: kat,
          tipe: "pemasukan",
          tanggal: dateOffset(-2),
          nominal: 225000 + i * 30000,
          keterangan: `Pemasukan tambahan minggu ke-2`,
        },
        {
          kategori: kat,
          tipe: "pengeluaran",
          tanggal: dateOffset(-1),
          nominal: 120000 + i * 15000,
          keterangan: `Pembelian perlengkapan & biaya perawatan`,
        },
      ],
    });
  }

  // Presensi Santri (10 hari terakhir)
  for (let d = -9; d <= 0; d++) {
    const tgl = dateOffset(d);
    for (let idx = 0; idx < santriRecords.length; idx++) {
      // Buat sebagian hadir, sebagian izin/alpa biar grafik bervariasi
      if ((idx + Math.abs(d)) % 5 === 0) continue;
      await prisma.presensiSantri.create({
        data: {
          nis: santriRecords[idx].nis,
          tanggal: tgl,
          jam: `05:${String(10 + (idx % 40)).padStart(2, "0")}:00`,
        },
      });
    }
  }

  // Izin Santri
  await prisma.izinSantri.createMany({
    data: [
      {
        nis: "PA05",
        tanggal: dateOffset(-1),
        tanggalSelesai: dateOffset(1),
        keterangan: "Pulang menghadiri acara keluarga di Demak",
      },
      {
        nis: "PI05",
        tanggal: dateOffset(0),
        tanggalSelesai: dateOffset(2),
        keterangan: "Izin sakit demam, istirahat di rumah",
      },
      {
        nis: "PA10",
        tanggal: dateOffset(-5),
        tanggalSelesai: dateOffset(-4),
        keterangan: "Mengikuti lomba MTQ tingkat kabupaten",
      },
    ],
  });

  // Program Tahfidz (multiple setoran bulan ini untuk 20 santri)
  for (let idx = 0; idx < santriRecords.length; idx++) {
    const s = santriRecords[idx];
    const juz = ((idx * 3) % 30) + 1;
    await prisma.tahfidz.createMany({
      data: [
        {
          nis: s.nis,
          juz: Math.max(1, juz - 1),
          surat: Math.min(114, (idx * 5) + 1),
          sampaiAyat: 15 + idx,
          tanggal: dateOffset(-6),
          keterangan: "lanjut",
          penyimak: idx < 10 ? "PA04" : "PI04",
        },
        {
          nis: s.nis,
          juz,
          surat: Math.min(114, (idx * 5) + 2),
          sampaiAyat: 25 + idx,
          tanggal: dateOffset(-1),
          keterangan: idx % 4 === 0 ? "ulang" : "lanjut",
          penyimak: idx < 10 ? "PA06" : "PI06",
        },
      ],
    });
  }

  // Buku Haid Santri Putri
  const putriList = santriRecords.filter((s) => s.jk === "perempuan");
  await prisma.haidRecord.createMany({
    data: [
      {
        santriId: putriList[0].id,
        tglMulai: new Date(Date.now() - 3 * 86400000),
        status: "haid",
        catatan: "Hari ke-4",
      },
      {
        santriId: putriList[1].id,
        tglMulai: new Date(Date.now() - 17 * 86400000),
        status: "haid",
        catatan: "Perlu pemantauan istihadhah",
      },
      {
        santriId: putriList[2].id,
        tglMulai: new Date(Date.now() - 20 * 86400000),
        tglSelesai: new Date(Date.now() - 13 * 86400000),
        durasiHari: 7,
        status: "suci",
      },
      {
        santriId: putriList[3].id,
        tglMulai: new Date(Date.now() - 25 * 86400000),
        tglSelesai: new Date(Date.now() - 19 * 86400000),
        durasiHari: 6,
        status: "suci",
      },
    ],
  });

  // PSB Pendaftar
  await prisma.psb.createMany({
    data: [
      {
        nik: "3374990101060001",
        namaLengkap: "Ahmad Zaki Mubarok",
        jenisKelamin: "laki-laki",
        programStudi: "S1 Pendidikan Agama Islam",
        angkatan: "2026",
        nomorHp: "081299880001",
        status: "menunggu",
      },
      {
        nik: "3374990101060002",
        namaLengkap: "Nur Aini Hidayah",
        jenisKelamin: "perempuan",
        programStudi: "S1 Ilmu Al-Qur'an dan Tafsir",
        angkatan: "2026",
        nomorHp: "081299880002",
        status: "menunggu",
      },
      {
        nik: "3374990101060003",
        namaLengkap: "Bima Sakti Nugroho",
        jenisKelamin: "laki-laki",
        programStudi: "S1 Teknologi Informasi",
        angkatan: "2026",
        nomorHp: "081299880003",
        status: "ditolak",
        catatan: "Bukti transfer belum terbaca jelas",
      },
    ],
  });

  // Timeline
  await prisma.timeline.createMany({
    data: [
      { tanggal: dateOffset(2), waktu: "08:00 WIB", acara: "Khataman Al-Qur'an Bulanan", tempat: "Masjid Al-Amanah" },
      { tanggal: dateOffset(5), waktu: "19:30 WIB", acara: "Pembacaan Maulid Simtudduror", tempat: "Aula Utama" },
      { tanggal: dateOffset(9), waktu: "09:00 WIB", acara: "Rapat Pengurus & Bendahara", tempat: "Ruang Rapat" },
      { tanggal: dateOffset(14), waktu: "07:30 WIB", acara: "Kerja Bakti Lingkungan Pondok", tempat: "Area Pondok" },
    ],
  });

  // Inventaris
  await prisma.inventaris.createMany({
    data: [
      { kode: "INV-001", namaBarang: "Proyektor Epson", kategori: "Elektronik", jumlah: 2, kondisi: "baik", lokasi: "Aula Utama" },
      { kode: "INV-002", namaBarang: "Mesin Cuci Putra 1", kategori: "Elektronik", jumlah: 3, kondisi: "baik", lokasi: "Asrama Putra" },
      { kode: "INV-003", namaBarang: "Mesin Cuci Putri 1", kategori: "Elektronik", jumlah: 3, kondisi: "baik", lokasi: "Asrama Putri" },
      { kode: "INV-004", namaBarang: "Sound System Masjid", kategori: "Audio", jumlah: 1, kondisi: "baik", lokasi: "Masjid" },
      { kode: "INV-005", namaBarang: "Kursi Lipat Santri", kategori: "Meubelair", jumlah: 45, kondisi: "rusak_ringan", lokasi: "Gudang" },
    ],
  });

  // Pinjam Gedung
  await prisma.pinjamGedung.createMany({
    data: [
      { namaPeminjam: "UKM Kesenian Islam", gedung: "Aula Utama", tanggalMulai: dateOffset(3), tanggalSelesai: dateOffset(3), keperluan: "Latihan Hadrah Persiapan Haflah", status: "disetujui" },
      { namaPeminjam: "Panitia PSB 2026", gedung: "Ruang Rapat", tanggalMulai: dateOffset(6), tanggalSelesai: dateOffset(7), keperluan: "Wawancara Calon Santri Baru", status: "disetujui" },
    ],
  });

  // Surat
  await prisma.letter.createMany({
    data: [
      { kategori: "keluar", nomorUrut: 1, nomorSurat: "001/SK/PP-AA/2026", tanggal: new Date(), perihal: "Surat Keterangan Santri Aktif", tujuan: "UIN Walisongo Semarang", status: "terbit", createdBy: adminUser.id },
      { kategori: "masuk", nomorUrut: 1, nomorSurat: "001/SM/PP-AA/2026", tanggal: new Date(), perihal: "Undangan Musabaqah Tilawatil Qur'an", tujuan: "Pengasuh PP Al-Amanah", status: "terbit", createdBy: adminUser.id },
      { kategori: "keputusan", nomorUrut: 1, nomorSurat: "001/KEP/PP-AA/2026", tanggal: new Date(), perihal: "SK Pengangkatan Pengurus Pondok 2026", tujuan: "Seluruh Santri", status: "terbit", createdBy: adminUser.id },
    ],
  });

  // Aspirasi
  await prisma.aspirasi.createMany({
    data: [
      { santriId: santriRecords[0].id, namaPengirim: santriRecords[0].nama, isAnonim: false, pesan: "Mohon penambahan rak sandal di depan masjid putra.", status: "selesai", tanggapan: "Sudah ditambahkan 2 rak baru, terima kasih.", tglTanggapan: new Date() },
      { santriId: santriRecords[10].id, namaPengirim: "Anonim", isAnonim: true, pesan: "Jadwal penggunaan mesin cuci putri mohon ditempel di dinding.", status: "diproses", tanggapan: "Sedang dicetak oleh pengurus putri.", tglTanggapan: new Date() },
      { santriId: santriRecords[2].id, namaPengirim: santriRecords[2].nama, isAnonim: false, pesan: "Lampu koridor lantai 2 asrama putra berkedip.", status: "diterima" },
    ],
  });

  // Logins (aktivitas dashboard)
  await prisma.login.createMany({
    data: [
      { userId: adminUser.id },
      { userId: ustadzRecords[0].userId },
      { userId: santriRecords[0].userId },
      { userId: santriRecords[10].userId },
      { userId: santriRecords[1].userId },
    ],
  });

  console.log("Dummy data lengkap berhasil dibuat (20 santri, 8 ustadz, 9 kategori cashflow, tahfidz, presensi, haid, psb, surat, inventaris, aspirasi).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
