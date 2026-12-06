import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: NextRequest, context: Context) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const { id } = await context.params;

  const page = await prisma.page.findUnique({
    where: { id },
  });

  if (!page) {
    return NextResponse.json({ ok: false, message: "Sayfa bulunamadı." }, { status: 404 });
  }

  if (page.isSystem) {
    return NextResponse.json(
      { ok: false, message: "Sistem sayfaları silinemez." },
      { status: 400 },
    );
  }

  await prisma.page.delete({ where: { id } });
  await prisma.menuItem.deleteMany({
    where: { pageId: id },
  });

  return NextResponse.json({ ok: true });
}
