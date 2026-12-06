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
  await prisma.galleryAlbum.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
