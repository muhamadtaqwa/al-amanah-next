import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { psbSchema } from "@/lib/validations";
import { mimeToImageExt } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const raw = {
      nik: String(formData.get("nik") || ""),
      nisn: formData.get("nisn") ? String(formData.get("nisn")) : null,
      namaLengkap: String(formData.get("namaLengkap") || ""),
      tempatLahir: formData.get("tempatLahir") ? String(formData.get("tempatLahir")) : null,
      tanggalLahir: formData.get("tanggalLahir") ? String(formData.get("tanggalLahir")) : null,
      jenisKelamin: String(formData.get("jenisKelamin") || ""),
      alamat: formData.get("alamat") ? String(formData.get("alamat")) : null,
      programStudi: String(formData.get("programStudi") || ""),
      angkatan: formData.get("angkatan") ? String(formData.get("angkatan")) : null,
      nomorHp: String(formData.get("nomorHp") || ""),
      namaAyah: formData.get("namaAyah") ? String(formData.get("namaAyah")) : null,
      namaIbu: formData.get("namaIbu") ? String(formData.get("namaIbu")) : null,
      noHpOrangTua: formData.get("noHpOrangTua") ? String(formData.get("noHpOrangTua")) : null,
    };

    const parsed = psbSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    const [existsPsb, existsSantri] = await Promise.all([
      prisma.psb.findUnique({ where: { nik: parsed.data.nik } }),
      prisma.santri.findFirst({ where: { nik: parsed.data.nik } }),
    ]);
    if (existsPsb || existsSantri) {
      return NextResponse.json(
        { message: "NIK sudah terdaftar." },
        { status: 400 }
      );
    }

    const file = formData.get("buktiPembayaran");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Upload bukti pembayaran terlebih dahulu." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "Ukuran file maksimal 5MB" }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ message: "Format gambar harus JPG/PNG/WEBP" }, { status: 400 });
    }

    const ext = mimeToImageExt(file.type);
    const filename = `bukti-psb-${Date.now()}-${parsed.data.nik}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "bukti-psb");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), Buffer.from(await file.arrayBuffer()));

    const created = await prisma.psb.create({
      data: {
        ...parsed.data,
        buktiPembayaran: `/uploads/bukti-psb/${filename}`,
        status: "menunggu",
      },
    });

    return NextResponse.json({ psb: created }, { status: 201 });
  } catch (error) {
    console.error("PSB store error:", error);
    return NextResponse.json({ message: "Gagal mengirim pendaftaran." }, { status: 500 });
  }
}
