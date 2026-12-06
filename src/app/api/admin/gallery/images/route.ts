import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { PUBLISH_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const imageSchema = z.object({
  id: z.string().optional().nullable(),
  albumId: z.string().optional().nullable(),
  branchId: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  url: z.string().min(1),
  alt: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  order: z.number().int().min(0).default(0),
  status: z.enum(PUBLISH_STATUSES).default("PUBLISHED"),
});

export async function POST(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = imageSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Görsel verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;

  if (payload.id) {
    const updated = await prisma.galleryImage.update({
      where: { id: payload.id },
      data: {
        albumId: payload.albumId ?? null,
        branchId: payload.branchId ?? null,
        title: payload.title ?? null,
        url: payload.url,
        alt: payload.alt ?? null,
        caption: payload.caption ?? null,
        order: payload.order,
        status: payload.status,
      },
    });
    return NextResponse.json({ ok: true, data: updated });
  }

  const created = await prisma.galleryImage.create({
    data: {
      albumId: payload.albumId ?? null,
      branchId: payload.branchId ?? null,
      title: payload.title ?? null,
      url: payload.url,
      alt: payload.alt ?? null,
      caption: payload.caption ?? null,
      order: payload.order,
      status: payload.status,
    },
  });
  return NextResponse.json({ ok: true, data: created });
}
