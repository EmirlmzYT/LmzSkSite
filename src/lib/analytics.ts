import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export type AnalyticsCollectInput = {
  eventType: string;
  path?: string | null;
  referrer?: string | null;
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  term?: string | null;
  content?: string | null;
  anonId?: string | null;
  sessionId?: string | null;
  metadataJson?: string | null;
  occurredAt?: Date | null;
};

function sanitizeValue(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed.slice(0, 512) : null;
}

export async function collectAnalyticsEvent(input: AnalyticsCollectInput) {
  return prisma.analyticsEvent.create({
    data: {
      eventType: input.eventType.trim().slice(0, 80),
      path: sanitizeValue(input.path),
      referrer: sanitizeValue(input.referrer),
      source: sanitizeValue(input.source),
      medium: sanitizeValue(input.medium),
      campaign: sanitizeValue(input.campaign),
      term: sanitizeValue(input.term),
      content: sanitizeValue(input.content),
      anonId: sanitizeValue(input.anonId),
      sessionId: sanitizeValue(input.sessionId),
      metadataJson: input.metadataJson ?? null,
      occurredAt: input.occurredAt ?? new Date(),
    },
  });
}

export async function runAnalyticsRetention() {
  const before = new Date(Date.now() - env.ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const result = await prisma.analyticsEvent.deleteMany({
    where: { occurredAt: { lt: before } },
  });
  return { deletedCount: result.count, before };
}

export async function getAnalyticsSummary() {
  const now = new Date();
  const last30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const last7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [events30, events7, conversions30, topPaths, topSources] = await Promise.all([
    prisma.analyticsEvent.count({
      where: { occurredAt: { gte: last30 }, eventType: "page_view" },
    }),
    prisma.analyticsEvent.count({
      where: { occurredAt: { gte: last7 }, eventType: "page_view" },
    }),
    prisma.analyticsEvent.count({
      where: { occurredAt: { gte: last30 }, eventType: "pre_registration_submitted" },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["path"],
      where: {
        occurredAt: { gte: last30 },
        eventType: "page_view",
        path: { not: null },
      },
      _count: { path: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ["source", "medium", "campaign"],
      where: {
        occurredAt: { gte: last30 },
        source: { not: null },
      },
      _count: { source: true },
      orderBy: { _count: { source: "desc" } },
      take: 10,
    }),
  ]);

  return {
    events30,
    events7,
    conversions30,
    topPaths: topPaths.map((item) => ({
      path: item.path,
      count: item._count.path,
    })),
    topSources: topSources.map((item) => ({
      source: item.source,
      medium: item.medium,
      campaign: item.campaign,
      count: item._count.source,
    })),
  };
}
