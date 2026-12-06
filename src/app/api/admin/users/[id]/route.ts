import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireApiUser(request, "KULUP_YONETICISI");
  if (auth.error || !auth.user) return auth.error;

  const { id } = await context.params;

  if (id === auth.user.id) {
    return NextResponse.json(
      { ok: false, message: "Kendi hesabinizi silemezsiniz." },
      { status: 400 },
    );
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ ok: false, message: "Kullanıcı bulunamadı." }, { status: 404 });
  }

  await prisma.session.deleteMany({ where: { userId: id } });
  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
