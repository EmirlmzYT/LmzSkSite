import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { buildWorkflowFields, createContentRevision, getRevisionOperation } from "@/lib/content-workflow";
import { PUBLISH_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const coachSchema = z.object({
  name: z.string().min(1),
  title: z.string().optional().nullable(),
  bio: z.string().optional().default(""),
  photoUrl: z.string().optional().nullable(),
  order: z.number().int().min(0).default(0),
});

const scheduleSchema = z.object({
  dayLabel: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  location: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
  order: z.number().int().min(0).default(0),
});

const galleryImageSchema = z.object({
  title: z.string().optional().nullable(),
  url: z.string().min(1),
  alt: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  order: z.number().int().min(0).default(0),
  status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
});

const branchSchema = z.object({
  id: z.string().optional().nullable(),
  name: z.string().min(2),
  slug: z.string().optional(),
  intro: z.string().optional().default(""),
  coverUrl: z.string().optional().nullable(),
  status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
  scheduledPublishAt: z.string().datetime().optional().nullable(),
  coaches: z.array(coachSchema).default([]),
  scheduleItems: z.array(scheduleSchema).default([]),
  galleryImages: z.array(galleryImageSchema).default([]),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const branches = await prisma.branch.findMany({
    include: {
      coaches: { orderBy: { order: "asc" } },
      scheduleItems: { orderBy: { order: "asc" } },
      galleryImages: { orderBy: { order: "asc" } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ ok: true, data: branches });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error || !auth.user) return auth.error;

  const parsed = branchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Branş verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const slug = slugify(payload.slug || payload.name);
  const existing = payload.id
    ? await prisma.branch.findUnique({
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
    const updated = await prisma.branch.update({
      where: { id: payload.id },
      data: {
        name: payload.name,
        slug,
        intro: payload.intro,
        coverUrl: payload.coverUrl,
        status: workflowFields.status,
        scheduledPublishAt: workflowFields.scheduledPublishAt,
        publishedAt: workflowFields.publishedAt,
        coaches: {
          deleteMany: {},
          create: payload.coaches,
        },
        scheduleItems: {
          deleteMany: {},
          create: payload.scheduleItems,
        },
        galleryImages: {
          deleteMany: {},
          create: payload.galleryImages,
        },
      },
      include: {
        coaches: { orderBy: { order: "asc" } },
        scheduleItems: { orderBy: { order: "asc" } },
        galleryImages: { orderBy: { order: "asc" } },
      },
    });

    await createContentRevision({
      contentType: "BRANCH",
      contentId: updated.id,
      createdById: auth.user.id,
      operation: getRevisionOperation(existing?.status, payload.status, false),
    });

    return NextResponse.json({ ok: true, data: updated });
  }

  const created = await prisma.branch.create({
    data: {
      name: payload.name,
      slug,
      intro: payload.intro,
      coverUrl: payload.coverUrl,
      status: workflowFields.status,
      scheduledPublishAt: workflowFields.scheduledPublishAt,
      publishedAt: workflowFields.publishedAt,
      coaches: { create: payload.coaches },
      scheduleItems: { create: payload.scheduleItems },
      galleryImages: { create: payload.galleryImages },
    },
    include: {
      coaches: { orderBy: { order: "asc" } },
      scheduleItems: { orderBy: { order: "asc" } },
      galleryImages: { orderBy: { order: "asc" } },
    },
  });

  await createContentRevision({
    contentType: "BRANCH",
    contentId: created.id,
    createdById: auth.user.id,
    operation: getRevisionOperation(null, payload.status, true),
  });

  return NextResponse.json({ ok: true, data: created });
}
