import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { createContentRevision, getRevisionOperation, buildWorkflowFields } from "@/lib/content-workflow";
import { PUBLISH_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const pageSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().min(2),
  slug: z.string().min(2).optional(),
  summary: z.string().optional().nullable(),
  content: z.string().optional().default(""),
  coverUrl: z.string().optional().nullable(),
  status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
  scheduledPublishAt: z.string().datetime().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const pages = await prisma.page.findMany({ orderBy: { createdAt: "asc" } });
  return NextResponse.json({ ok: true, data: pages });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error || !auth.user) return auth.error;

  const parsed = pageSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Sayfa verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const slug = slugify(payload.slug || payload.title);
  const existing = payload.id
    ? await prisma.page.findUnique({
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
    const updated = await prisma.page.update({
      where: { id: payload.id },
      data: {
        title: payload.title,
        slug,
        summary: payload.summary,
        content: payload.content,
        coverUrl: payload.coverUrl,
        status: workflowFields.status,
        scheduledPublishAt: workflowFields.scheduledPublishAt,
        publishedAt: workflowFields.publishedAt,
      },
    });

    await createContentRevision({
      contentType: "PAGE",
      contentId: updated.id,
      createdById: auth.user.id,
      operation: getRevisionOperation(existing?.status, payload.status, false),
    });

    return NextResponse.json({ ok: true, data: updated });
  }

  const created = await prisma.page.create({
    data: {
      title: payload.title,
      slug,
      summary: payload.summary,
      content: payload.content,
      coverUrl: payload.coverUrl,
      status: workflowFields.status,
      scheduledPublishAt: workflowFields.scheduledPublishAt,
      publishedAt: workflowFields.publishedAt,
      isSystem: false,
    },
  });

  await createContentRevision({
    contentType: "PAGE",
    contentId: created.id,
    createdById: auth.user.id,
    operation: getRevisionOperation(null, payload.status, true),
  });

  return NextResponse.json({ ok: true, data: created });
}
