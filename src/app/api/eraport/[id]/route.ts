import { NextResponse } from "next/server";
import { unlink } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { resolveEraportFilePath } from "@/lib/eraport";
import { parsePositiveInt } from "@/lib/utils";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json(
      { message: "Hanya admin yang dapat menghapus E-Rapor." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const eraportId = parsePositiveInt(id);
    if (!eraportId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const eraport = await prisma.eraport.findUnique({
      where: { id: eraportId },
    });
    if (!eraport) {
      return NextResponse.json(
        { message: "E-Rapor tidak ditemukan." },
        { status: 404 }
      );
    }

    const fullPath = resolveEraportFilePath(eraport.filePath);
    if (fullPath) {
      await unlink(fullPath).catch(() => {});
    }

    await prisma.eraport.delete({ where: { id: eraport.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete eraport error:", error);
    return NextResponse.json(
      { message: "Gagal menghapus E-Rapor." },
      { status: 500 }
    );
  }
}
