import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { cashflowUpdateSchema } from "@/lib/validations";
import { canInputCashflow } from "@/lib/cashflow";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!canInputCashflow(user)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = cashflowUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.cashflow.update({
      where: { id: Number(id) },
      data: parsed.data,
    });
    return NextResponse.json({ cashflow: updated });
  } catch (error) {
    console.error("Update cashflow error:", error);
    return NextResponse.json({ message: "Gagal mengupdate cashflow." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!canInputCashflow(user)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    await prisma.cashflow.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete cashflow error:", error);
    return NextResponse.json({ message: "Gagal menghapus cashflow." }, { status: 500 });
  }
}
