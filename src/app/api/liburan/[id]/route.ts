import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { liburanSchema } from "@/lib/validations";
import { formatJakartaDate, parsePositiveInt } from "@/lib/utils";

function canManageLiburan(
  user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>>,
  nis: string
) {
  if (user.role === "admin") return true;
  return user.role === "santri" && user.santri?.nis === nis;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const liburanId = parsePositiveInt(id);
    if (!liburanId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const existing = await prisma.liburan.findUnique({
      where: { id: liburanId },
    });
    if (!existing) {
      return NextResponse.json(
        { message: "Data liburan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canManageLiburan(user, existing.nis)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = liburanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const nextNis =
      user.role === "admin" && parsed.data.nis ? parsed.data.nis : existing.nis;
    if (nextNis !== existing.nis) {
      const targetSantri = await prisma.santri.findUnique({
        where: { nis: nextNis },
        select: { nis: true },
      });
      if (!targetSantri) {
        return NextResponse.json(
          { message: "Data santri tidak ditemukan." },
          { status: 404 }
        );
      }
    }
    const tanggalKembali = parsed.data.tanggalKembali || null;
    if (tanggalKembali && tanggalKembali < parsed.data.tanggalPulang) {
      return NextResponse.json(
        { message: "Tanggal kembali tidak boleh lebih awal dari tanggal pulang." },
        { status: 400 }
      );
    }

    const updated = await prisma.liburan.update({
      where: { id: existing.id },
      data: {
        nis: nextNis,
        namaLiburan: parsed.data.namaLiburan,
        tanggalPulang: parsed.data.tanggalPulang,
        tanggalKembali,
        penjemput: parsed.data.penjemput || null,
        keterangan: parsed.data.keterangan || null,
      },
    });

    return NextResponse.json({ liburan: updated });
  } catch (error) {
    console.error("Update liburan error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui data liburan." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const liburanId = parsePositiveInt(id);
    if (!liburanId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const existing = await prisma.liburan.findUnique({
      where: { id: liburanId },
    });
    if (!existing) {
      return NextResponse.json(
        { message: "Data liburan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canManageLiburan(user, existing.nis)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const action = body?.action === "batal" ? "batal" : "kembali";

    const todayStr = formatJakartaDate();

    const tanggalKembali =
      action === "batal"
        ? null
        : todayStr >= existing.tanggalPulang
        ? todayStr
        : existing.tanggalPulang;

    const updated = await prisma.liburan.update({
      where: { id: existing.id },
      data: { tanggalKembali },
    });

    return NextResponse.json({ liburan: updated });
  } catch (error) {
    console.error("Patch liburan error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui status kembali." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const liburanId = parsePositiveInt(id);
    if (!liburanId) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const existing = await prisma.liburan.findUnique({
      where: { id: liburanId },
    });
    if (!existing) {
      return NextResponse.json(
        { message: "Data liburan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canManageLiburan(user, existing.nis)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await prisma.liburan.delete({ where: { id: existing.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete liburan error:", error);
    return NextResponse.json(
      { message: "Gagal menghapus data liburan." },
      { status: 500 }
    );
  }
}
