import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import {
  buildWorkflowFields,
  createContentRevision,
  getRevisionOperation,
} from "@/lib/content-workflow";
import { GALLERY_ALBUM_CATEGORIES, PUBLISH_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const albumSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().min(2),
  slug: z.string().optional(),
  description: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  category: z.enum(GALLERY_ALBUM_CATEGORIES).default("GENERAL"),
  status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
  scheduledPublishAt: z.string().datetime().optional().nullable(),
  order: z.number().int().min(0).default(0),
  images: z
    .array(
      z.object({
        title: z.string().optional().nullable(),
        url: z.string().min(1),
        alt: z.string().optional().nullable(),
        caption: z.string().optional().nullable(),
        order: z.number().int().min(0).default(0),
        status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
      }),
    )
    .default([]),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const albums = await prisma.galleryAlbum.findMany({
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, data: albums });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error || !auth.user) return auth.error;

  const parsed = albumSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Albüm verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const slug = slugify(payload.slug || payload.title);
  const existing = payload.id
    ? await prisma.galleryAlbum.findUnique({
        where: { id: payload.id },
        select: { id: true, status: true, publishedAt: true },
      })
    : null;
  const workflowFields = buildWorkflowFields({
    status: payload.status,
    scheduledPublishAt: payload.scheduledPublishAt,
    previousPublishedAt: existing?.publishedAt,
  });

  if (payload.id) {
    const updated = await prisma.galleryAlbum.update({
      where: { id: payload.id },
      data: {
        title: payload.title,
        slug,
        description: payload.description,
        coverUrl: payload.coverUrl,
        category: payload.category,
        status: workflowFields.status,
        scheduledPublishAt: workflowFields.scheduledPublishAt,
        publishedAt: workflowFields.publishedAt,
        order: payload.order,
        images: {
          deleteMany: {},
          create: payload.images,
        },
      },
      include: { images: { orderBy: { order: "asc" } } },
    });

    await createContentRevision({
      contentType: "GALLERY_ALBUM",
      contentId: updated.id,
      createdById: auth.user.id,
      operation: getRevisionOperation(existing?.status, payload.status, false),
    });

    return NextResponse.json({ ok: true, data: updated });
  }

  const created = await prisma.galleryAlbum.create({
    data: {
      title: payload.title,
      slug,
      description: payload.description,
      coverUrl: payload.coverUrl,
      category: payload.category,
      status: workflowFields.status,
      scheduledPublishAt: workflowFields.scheduledPublishAt,
      publishedAt: workflowFields.publishedAt,
      order: payload.order,
      images: { create: payload.images },
    },
    include: { images: { orderBy: { order: "asc" } } },
  });

  await createContentRevision({
    contentType: "GALLERY_ALBUM",
    contentId: created.id,
    createdById: auth.user.id,
    operation: getRevisionOperation(null, payload.status, true),
  });

  return NextResponse.json({ ok: true, data: created });
}
