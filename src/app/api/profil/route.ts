import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  profilSantriUpdateSchema,
  profilUstadzUpdateSchema,
} from "@/lib/validations";

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (user.role === "ustadz" && user.ustadz) {
      const parsed = profilUstadzUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { message: parsed.error.issues[0]?.message || "Data tidak valid" },
          { status: 400 }
        );
      }

      const updated = await prisma.ustadz.update({
        where: { id: user.ustadz.id },
        data: parsed.data,
      });

      return NextResponse.json({ ustadz: updated });
    }

    if (user.role === "santri" && user.santri) {
      const parsed = profilSantriUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { message: parsed.error.issues[0]?.message || "Data tidak valid" },
          { status: 400 }
        );
      }

      const updated = await prisma.santri.update({
        where: { id: user.santri.id },
        data: parsed.data,
      });

      return NextResponse.json({ santri: updated });
    }

    return NextResponse.json(
      { message: "Profil biodata hanya tersedia untuk akun santri dan ustadz." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Update profil error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
