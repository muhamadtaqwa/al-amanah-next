import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { mimeToImageExt, parsePositiveInt } from "@/lib/utils";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const pembayaranId = parsePositiveInt(id);
    if (!pembayaranId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }
    const p = await prisma.pembayaran.findUnique({ where: { id: pembayaranId } });

    if (!p) {
      return NextResponse.json({ message: "Tagihan tidak ditemukan" }, { status: 404 });
    }

    const isOwner = user.role === "santri" && user.santri?.nis === p.nis;
    if (user.role !== "admin" && !isOwner) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("bukti");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "File bukti wajib dipilih" }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "Ukuran file maksimal 5MB" }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ message: "Format gambar harus JPG/PNG/WEBP" }, { status: 400 });
    }

    const ext = mimeToImageExt(file.type);
    const filename = `bukti-${pembayaranId}-${Date.now()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "bukti");
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    const publicPath = `/uploads/bukti/${filename}`;
    await prisma.pembayaran.update({
      where: { id: pembayaranId },
      data: { bukti: publicPath, statusVerifikasi: "menunggu" },
    });

    return NextResponse.json({ success: true, bukti: publicPath });
  } catch (error) {
    console.error("Upload bukti error:", error);
    return NextResponse.json({ message: "Gagal mengunggah bukti." }, { status: 500 });
  }
}
