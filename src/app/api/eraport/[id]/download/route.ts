import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  getEraportJadwalState,
  resolveEraportFilePath,
} from "@/lib/eraport";
import { parsePositiveInt } from "@/lib/utils";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const eraportId = parsePositiveInt(id);
    if (!eraportId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const eraport = await prisma.eraport.findUnique({
      where: { id: eraportId },
      include: { santri: { select: { nis: true, namaLengkap: true } } },
    });
    if (!eraport) {
      return NextResponse.json(
        { message: "E-Rapor tidak ditemukan." },
        { status: 404 }
      );
    }

    if (user.role === "santri") {
      if (user.santri?.nis !== eraport.nis) {
        return NextResponse.json(
          { message: "Anda tidak memiliki akses ke rapor ini." },
          { status: 403 }
        );
      }
      const jadwal = await getEraportJadwalState();
      if (!jadwal.isOpen) {
        return NextResponse.json(
          { message: "Masa unduh E-Rapor sedang ditutup." },
          { status: 403 }
        );
      }
    } else if (user.role !== "admin" && user.role !== "ustadz") {
      return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
    }

    const fullPath = resolveEraportFilePath(eraport.filePath);
    if (!fullPath) {
      return NextResponse.json(
        { message: "Path file tidak valid." },
        { status: 404 }
      );
    }

    const buffer = await readFile(fullPath).catch(() => null);
    if (!buffer) {
      return NextResponse.json(
        { message: "File PDF E-Rapor tidak ditemukan." },
        { status: 404 }
      );
    }

    const namaSantri = slugify(eraport.santri?.namaLengkap || eraport.nis);
    const semester = slugify(eraport.semester);
    const tahun = slugify(eraport.tahunAjaran);
    const downloadName = `E-Rapor_${namaSantri}_${semester}_${tahun}.pdf`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Download eraport error:", error);
    return NextResponse.json(
      { message: "Gagal mengunduh E-Rapor." },
      { status: 500 }
    );
  }
}
