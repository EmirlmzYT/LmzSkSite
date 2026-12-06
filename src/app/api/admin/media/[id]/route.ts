import { unlink } from "node:fs/promises";
import path from "node:path";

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

  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    include: {
      variants: true,
    },
  });

  if (!asset) {
    return NextResponse.json({ ok: false, message: "Dosya bulunamadı." }, { status: 404 });
  }

  const absolutePath = path.join(process.cwd(), "public", asset.relativePath);
  await unlink(absolutePath).catch(() => undefined);

  for (const variant of asset.variants) {
    const variantPath = path.join(process.cwd(), "public", variant.relativePath);
    await unlink(variantPath).catch(() => undefined);
  }

  await prisma.mediaAsset.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
