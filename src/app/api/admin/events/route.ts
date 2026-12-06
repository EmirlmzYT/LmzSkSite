import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import {
  buildWorkflowFields,
  createContentRevision,
  getRevisionOperation,
} from "@/lib/content-workflow";
import { PUBLISH_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const eventSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().min(2),
  slug: z.string().optional(),
  excerpt: z.string().optional().nullable(),
  content: z.string().optional().default(""),
  coverUrl: z.string().optional().nullable(),
  eventDate: z.string().datetime(),
  location: z.string().optional().nullable(),
  registrationUrl: z.string().optional().nullable(),
  status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
  scheduledPublishAt: z.string().datetime().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const events = await prisma.event.findMany({
    orderBy: [{ eventDate: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, data: events });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error || !auth.user) return auth.error;

  const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Etkinlik verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const slug = slugify(payload.slug || payload.title);
  const existing = payload.id
    ? await prisma.event.findUnique({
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
    const updated = await prisma.event.update({
      where: { id: payload.id },
      data: {
        title: payload.title,
        slug,
        excerpt: payload.excerpt,
        content: payload.content,
        coverUrl: payload.coverUrl,
        eventDate: new Date(payload.eventDate),
        location: payload.location,
        registrationUrl: payload.registrationUrl,
        status: workflowFields.status,
        publishedAt: workflowFields.publishedAt,
        scheduledPublishAt: workflowFields.scheduledPublishAt,
      },
    });

    await createContentRevision({
      contentType: "EVENT",
      contentId: updated.id,
      createdById: auth.user.id,
      operation: getRevisionOperation(existing?.status, payload.status, false),
    });

    return NextResponse.json({ ok: true, data: updated });
  }

  const created = await prisma.event.create({
    data: {
      title: payload.title,
      slug,
      excerpt: payload.excerpt,
      content: payload.content,
      coverUrl: payload.coverUrl,
      eventDate: new Date(payload.eventDate),
      location: payload.location,
      registrationUrl: payload.registrationUrl,
      status: workflowFields.status,
      publishedAt: workflowFields.publishedAt,
      scheduledPublishAt: workflowFields.scheduledPublishAt,
    },
  });

  await createContentRevision({
    contentType: "EVENT",
    contentId: created.id,
    createdById: auth.user.id,
    operation: getRevisionOperation(null, payload.status, true),
  });

  return NextResponse.json({ ok: true, data: created });
}
