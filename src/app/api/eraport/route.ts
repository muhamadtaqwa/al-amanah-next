import { NextResponse } from "next/server";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { eraportUploadSchema } from "@/lib/validations";
import { ERAPORT_STORAGE_DIR } from "@/lib/eraport";

function hasPdfMagicBytes(buffer: Buffer): boolean {
  return (
    buffer.length >= 5 &&
    buffer[0] === 0x25 && // %
    buffer[1] === 0x50 && // P
    buffer[2] === 0x44 && // D
    buffer[3] === 0x46 && // F
    buffer[4] === 0x2d    // -
  );
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json(
      { message: "Hanya admin yang dapat mengunggah E-Rapor." },
      { status: 403 }
    );
  }

  let writtenPath: string | null = null;

  try {
    const formData = await request.formData();
    const parsed = eraportUploadSchema.safeParse({
      nis: String(formData.get("nis") || ""),
      judul: String(formData.get("judul") || ""),
      semester: String(formData.get("semester") || ""),
      tahunAjaran: String(formData.get("tahunAjaran") || ""),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const santri = await prisma.santri.findUnique({
      where: { nis: parsed.data.nis },
      select: { nis: true },
    });
    if (!santri) {
      return NextResponse.json(
        { message: "Santri tidak ditemukan." },
        { status: 404 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "File PDF wajib dipilih." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Ukuran file PDF maksimal 10MB." },
        { status: 400 }
      );
    }

    const isPdfMimeOrExt =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdfMimeOrExt) {
      return NextResponse.json(
        { message: "File harus berformat PDF." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasPdfMagicBytes(buffer)) {
      return NextResponse.json(
        { message: "Isi file tidak valid. Pastikan file benar-benar PDF." },
        { status: 400 }
      );
    }

    const safeNis = parsed.data.nis.replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = `eraport-${safeNis}-${Date.now()}.pdf`;
    await mkdir(ERAPORT_STORAGE_DIR, { recursive: true });
    writtenPath = path.join(ERAPORT_STORAGE_DIR, filename);
    await writeFile(writtenPath, buffer);

    const created = await prisma.eraport.create({
      data: {
        nis: parsed.data.nis,
        judul: parsed.data.judul,
        semester: parsed.data.semester,
        tahunAjaran: parsed.data.tahunAjaran,
        filePath: filename,
        fileName: file.name,
        fileSize: file.size,
        uploadedBy: user.id,
      },
    });

    return NextResponse.json({ eraport: created }, { status: 201 });
  } catch (error) {
    if (writtenPath) {
      await unlink(writtenPath).catch(() => {});
    }
    console.error("Upload eraport error:", error);
    return NextResponse.json(
      { message: "Gagal mengunggah E-Rapor." },
      { status: 500 }
    );
  }
}
