import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const santriSchema = z.object({
  jenisKelamin: z.enum(["laki-laki", "perempuan"], {
    message: "Pilih jenis kelamin",
  }),
  nisn: z.string().optional().nullable(),
  nik: z.string().optional().nullable(),
  namaLengkap: z.string().trim().min(2, "Nama lengkap wajib diisi"),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  alamat: z.string().optional().nullable(),
  desa: z.string().optional().nullable(),
  kecamatan: z.string().optional().nullable(),
  kabupaten: z.string().optional().nullable(),
  provinsi: z.string().optional().nullable(),
  programStudi: z.string().optional().nullable(),
  angkatan: z.string().optional().nullable(),
  tahunMasuk: z.string().optional().nullable(),
  kamar: z.string().optional().nullable(),
  nomorHp: z.string().optional().nullable(),
  status: z.enum(["aktif", "boyong", "lulus"]).default("aktif"),
  namaAyah: z.string().optional().nullable(),
  nikAyah: z.string().optional().nullable(),
  pekerjaanAyah: z.string().optional().nullable(),
  namaIbu: z.string().optional().nullable(),
  nikIbu: z.string().optional().nullable(),
  pekerjaanIbu: z.string().optional().nullable(),
  noHpOrangTua: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

export const ustadzSchema = z.object({
  nipNuptk: z.string().optional().nullable(),
  nik: z.string().optional().nullable(),
  namaLengkap: z.string().trim().min(2, "Nama lengkap wajib diisi"),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  jenisKelamin: z.enum(["laki-laki", "perempuan"]).optional().nullable(),
  pendidikanTerakhir: z.string().optional().nullable(),
  alamat: z.string().optional().nullable(),
  status: z.enum(["aktif", "nonaktif"]).default("aktif"),
  statusKepegawaian: z.string().optional().nullable(),
  tanggalMulaiTugas: z.string().optional().nullable(),
  nomorHp: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

export const pembayaranSchema = z.object({
  nis: z.string().trim().min(1, "Santri wajib dipilih"),
  jenis: z.string().trim().min(1, "Kategori pembayaran wajib dipilih"),
  namaPembayaran: z.string().trim().min(1, "Nama pembayaran wajib diisi"),
  nominal: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  tglJatuhTempo: z.string().optional().nullable(),
});

export const pembayaranUpdateSchema = z.object({
  namaPembayaran: z.string().trim().min(1, "Nama pembayaran wajib diisi"),
  nominal: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  tglJatuhTempo: z.string().optional().nullable(),
});

export const generatePembayaranSchema = z.object({
  jenis: z.string().trim().min(1, "Jenis pembayaran wajib dipilih"),
  nominal: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  semester: z.string().optional().nullable(),
  bulan: z.string().optional().nullable(),
  tahun: z.string().optional().nullable(),
  namaPembayaran: z.string().optional().nullable(),
  target: z.enum(["semua", "putra", "putri"]).optional().default("semua"),
  kecualikan: z.string().optional().nullable(),
  tglJatuhTempo: z.string().optional().nullable(),
});

export const cicilanSchema = z.object({
  nominal: z.coerce.number().int().min(1, "Nominal cicilan harus lebih dari 0"),
});

export const CASHFLOW_KATEGORI_KEYS = [
  "kas_putra",
  "kas_putri",
  "anjem",
  "spp",
  "operasional",
  "tahlil",
  "khotmil",
  "mesin_cuci",
  "mesin_cuci_putri",
] as const;

export const cashflowSchema = z.object({
  kategori: z.enum(CASHFLOW_KATEGORI_KEYS),
  tipe: z.enum(["pemasukan", "pengeluaran"]),
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  nominal: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  keterangan: z.string().trim().min(1, "Keterangan wajib diisi"),
});

export const cashflowUpdateSchema = z.object({
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  nominal: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  keterangan: z.string().trim().min(1, "Keterangan wajib diisi"),
});

export const presensiUstadzSchema = z.object({
  niu: z.string().trim().min(1, "NIU wajib diisi"),
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  status: z.enum(["hadir", "tidak_hadir"]),
  honor: z.coerce.number().int().min(0),
});

export const presensiSantriSchema = z.object({
  nis: z.string().trim().min(1, "NIS wajib diisi"),
});

export const izinSantriSchema = z.object({
  tanggal: z.string().trim().min(1, "Tanggal mulai wajib diisi"),
  tanggalSelesai: z.string().optional().nullable(),
  keterangan: z.string().trim().min(1, "Keterangan izin wajib diisi").max(500),
});

export const tahfidzSchema = z.object({
  nis: z.string().trim().min(1, "Santri wajib dipilih"),
  juz: z.coerce.number().int().min(1).max(30),
  surat: z.coerce.number().int().min(1).max(114),
  sampaiAyat: z.coerce.number().int().min(1),
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  keterangan: z.enum(["lanjut", "ulang"]),
  penyimak: z.string().trim().min(1, "Penyimak wajib dipilih"),
});

export const tahfidzUpdateSchema = tahfidzSchema.omit({ nis: true });

export const timelineSchema = z.object({
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  waktu: z.string().optional().nullable(),
  acara: z.string().trim().min(1, "Nama acara wajib diisi"),
  tempat: z.string().optional().nullable(),
});

export const haidStartSchema = z.object({
  santriId: z.coerce.number().int().optional(),
  tglMulai: z.string().optional(),
  tglSelesai: z.string().optional().nullable(),
  warnaDarah: z.string().optional().nullable(),
  catatan: z.string().optional().nullable(),
});

export const haidSelesaiSchema = z.object({
  tglSelesai: z.string().optional(),
});

export const psbSchema = z.object({
  nik: z.string().trim().min(8, "NIK wajib diisi (min 8 digit)"),
  nisn: z.string().optional().nullable(),
  namaLengkap: z.string().trim().min(2, "Nama lengkap wajib diisi"),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  jenisKelamin: z.enum(["laki-laki", "perempuan"]),
  alamat: z.string().optional().nullable(),
  programStudi: z.string().trim().min(1, "Program studi wajib dipilih"),
  angkatan: z.string().optional().nullable(),
  nomorHp: z.string().trim().min(8, "Nomor HP wajib diisi"),
  namaAyah: z.string().optional().nullable(),
  namaIbu: z.string().optional().nullable(),
  noHpOrangTua: z.string().optional().nullable(),
});

export const psbVerifikasiSchema = z.object({
  status: z.enum(["diterima", "ditolak"]),
  catatan: z.string().optional().nullable(),
});

export const aspirasiSchema = z.object({
  pesan: z.string().trim().min(3, "Pesan minimal 3 karakter"),
  isAnonim: z.boolean().optional().default(false),
});

export const aspirasiTanggapanSchema = z.object({
  status: z.enum(["diterima", "diproses", "selesai"]),
  tanggapan: z.string().trim().min(1, "Tanggapan wajib diisi"),
});

export const inventarisSchema = z.object({
  kode: z.string().trim().min(1, "Kode barang wajib diisi"),
  namaBarang: z.string().trim().min(1, "Nama barang wajib diisi"),
  kategori: z.string().optional().nullable(),
  jumlah: z.coerce.number().int().min(1, "Jumlah minimal 1"),
  kondisi: z.enum(["baik", "rusak_ringan", "rusak_berat"]).default("baik"),
  lokasi: z.string().optional().nullable(),
  keterangan: z.string().optional().nullable(),
});

export const pinjamGedungSchema = z.object({
  namaPeminjam: z.string().trim().min(1, "Nama peminjam wajib diisi"),
  gedung: z.string().trim().min(1, "Nama gedung wajib diisi"),
  tanggalMulai: z.string().trim().min(1, "Tanggal mulai wajib diisi"),
  tanggalSelesai: z.string().optional().nullable(),
  jamMulai: z.string().optional().nullable(),
  jamSelesai: z.string().optional().nullable(),
  keperluan: z.string().trim().min(1, "Keperluan wajib diisi"),
  status: z.enum(["menunggu", "disetujui", "ditolak"]).default("disetujui"),
});

export const letterSchema = z.object({
  kategori: z.enum(["masuk", "keluar", "keputusan"]),
  tanggal: z.string().trim().min(1, "Tanggal wajib diisi"),
  perihal: z.string().trim().min(1, "Perihal wajib diisi"),
  tujuan: z.string().optional().nullable(),
  isi: z.string().optional().nullable(),
  penandatangan: z.string().optional().nullable(),
});

export const gantiPasswordSchema = z.object({
  passwordLama: z.string().min(1, "Password lama wajib diisi"),
  passwordBaru: z.string().min(6, "Password baru minimal 6 karakter"),
});

export const profilUstadzUpdateSchema = z.object({
  namaLengkap: z.string().trim().min(2, "Nama lengkap wajib diisi"),
  nipNuptk: z.string().optional().nullable(),
  nik: z.string().optional().nullable(),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  jenisKelamin: z.enum(["laki-laki", "perempuan"]).optional(),
  pendidikanTerakhir: z.string().optional().nullable(),
  alamat: z.string().optional().nullable(),
  nomorHp: z.string().optional().nullable(),
});

export const profilSantriUpdateSchema = z.object({
  namaLengkap: z.string().trim().min(2, "Nama lengkap wajib diisi"),
  nik: z.string().optional().nullable(),
  tempatLahir: z.string().optional().nullable(),
  tanggalLahir: z.string().optional().nullable(),
  jenisKelamin: z.enum(["laki-laki", "perempuan"]).optional(),
  alamat: z.string().optional().nullable(),
  desa: z.string().optional().nullable(),
  kecamatan: z.string().optional().nullable(),
  kabupaten: z.string().optional().nullable(),
  provinsi: z.string().optional().nullable(),
  programStudi: z.string().optional().nullable(),
  angkatan: z.string().optional().nullable(),
  kamar: z.string().optional().nullable(),
  nomorHp: z.string().optional().nullable(),
  namaAyah: z.string().optional().nullable(),
  nikAyah: z.string().optional().nullable(),
  pekerjaanAyah: z.string().optional().nullable(),
  namaIbu: z.string().optional().nullable(),
  nikIbu: z.string().optional().nullable(),
  pekerjaanIbu: z.string().optional().nullable(),
  noHpOrangTua: z.string().optional().nullable(),
});

export const simpanLokasiSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export const eraportJadwalSchema = z.object({
  bukaMulai: z.string().min(1, "Waktu mulai wajib diisi"),
  bukaSelesai: z.string().min(1, "Waktu selesai wajib diisi"),
});

export const eraportUploadSchema = z.object({
  nis: z.string().min(1, "Santri wajib dipilih"),
  judul: z.string().min(1, "Judul wajib diisi").max(150),
  semester: z.enum(["Gasal", "Genap"]),
  tahunAjaran: z.string().min(1, "Tahun ajaran wajib diisi").max(30),
});

export const liburanSchema = z.object({
  nis: z.string().optional(),
  namaLiburan: z.string().min(1, "Periode liburan wajib diisi").max(150),
  tanggalPulang: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal pulang tidak valid"),
  tanggalKembali: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal kembali tidak valid")
    .optional()
    .nullable()
    .or(z.literal("")),
  penjemput: z.string().max(100).optional().nullable(),
  keterangan: z.string().max(255).optional().nullable(),
});
