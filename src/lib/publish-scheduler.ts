import { prisma } from "@/lib/prisma";
import { createContentRevision } from "@/lib/content-workflow";
import type { ScheduleContentType, ScheduleState } from "@/lib/constants";
import type { ScheduledItem } from "@/types/admin";

function toScheduleState(date: Date): ScheduleState {
  const now = new Date();
  const todayKey = now.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
  const dateKey = date.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

  if (dateKey === todayKey) return "TODAY";
  if (date.getTime() < now.getTime()) return "OVERDUE";
  return "UPCOMING";
}

function mapScheduledItem(
  contentType: ScheduleContentType,
  item: {
    id: string;
    title: string;
    slug: string;
    scheduledPublishAt: Date | null;
    status: string;
  },
): ScheduledItem | null {
  if (!item.scheduledPublishAt) return null;

  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    contentType,
    scheduledPublishAt: item.scheduledPublishAt.toISOString(),
    scheduleState: toScheduleState(item.scheduledPublishAt),
    status:
      item.status === "IN_REVIEW" ||
      item.status === "APPROVED" ||
      item.status === "PUBLISHED"
        ? item.status
        : "DRAFT",
  };
}

export async function listScheduledItems() {
  const [pages, branches, announcements, albums, events, achievements] = await Promise.all([
    prisma.page.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, title: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
    prisma.branch.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, name: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
    prisma.announcement.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, title: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
    prisma.galleryAlbum.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, title: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
    prisma.event.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, title: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
    prisma.achievement.findMany({
      where: { scheduledPublishAt: { not: null } },
      select: { id: true, title: true, slug: true, scheduledPublishAt: true, status: true },
      orderBy: { scheduledPublishAt: "asc" },
    }),
  ]);

  const merged = [
    ...pages
      .map((item) => mapScheduledItem("PAGE", item))
      .filter((item): item is ScheduledItem => Boolean(item)),
    ...branches
      .map((item) =>
        mapScheduledItem("BRANCH", {
          id: item.id,
          title: item.name,
          slug: item.slug,
          scheduledPublishAt: item.scheduledPublishAt,
          status: item.status,
        }),
      )
      .filter((item): item is ScheduledItem => Boolean(item)),
    ...announcements
      .map((item) => mapScheduledItem("ANNOUNCEMENT", item))
      .filter((item): item is ScheduledItem => Boolean(item)),
    ...albums
      .map((item) => mapScheduledItem("GALLERY_ALBUM", item))
      .filter((item): item is ScheduledItem => Boolean(item)),
    ...events
      .map((item) => mapScheduledItem("EVENT", item))
      .filter((item): item is ScheduledItem => Boolean(item)),
    ...achievements
      .map((item) => mapScheduledItem("ACHIEVEMENT", item))
      .filter((item): item is ScheduledItem => Boolean(item)),
  ];

  return merged.sort((a, b) => a.scheduledPublishAt.localeCompare(b.scheduledPublishAt));
}

export async function publishDueItems(now = new Date()) {
  const dueFilter = { status: "APPROVED", scheduledPublishAt: { lte: now } } as const;

  const [pages, branches, announcements, albums, events, achievements] = await Promise.all([
    prisma.page.findMany({
      where: dueFilter,
      select: { id: true },
    }),
    prisma.branch.findMany({
      where: dueFilter,
      select: { id: true },
    }),
    prisma.announcement.findMany({
      where: dueFilter,
      select: { id: true },
    }),
    prisma.galleryAlbum.findMany({
      where: dueFilter,
      select: { id: true },
    }),
    prisma.event.findMany({
      where: dueFilter,
      select: { id: true },
    }),
    prisma.achievement.findMany({
      where: dueFilter,
      select: { id: true },
    }),
  ]);

  for (const page of pages) {
    await prisma.page.update({
      where: { id: page.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "PAGE",
      contentId: page.id,
      operation: "AUTO_PUBLISH",
    });
  }

  for (const branch of branches) {
    await prisma.branch.update({
      where: { id: branch.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "BRANCH",
      contentId: branch.id,
      operation: "AUTO_PUBLISH",
    });
  }

  for (const announcement of announcements) {
    await prisma.announcement.update({
      where: { id: announcement.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "ANNOUNCEMENT",
      contentId: announcement.id,
      operation: "AUTO_PUBLISH",
    });
  }

  for (const album of albums) {
    await prisma.galleryAlbum.update({
      where: { id: album.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "GALLERY_ALBUM",
      contentId: album.id,
      operation: "AUTO_PUBLISH",
    });
  }

  for (const event of events) {
    await prisma.event.update({
      where: { id: event.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "EVENT",
      contentId: event.id,
      operation: "AUTO_PUBLISH",
    });
  }

  for (const achievement of achievements) {
    await prisma.achievement.update({
      where: { id: achievement.id },
      data: { status: "PUBLISHED", scheduledPublishAt: null, publishedAt: now },
    });
    await createContentRevision({
      contentType: "ACHIEVEMENT",
      contentId: achievement.id,
      operation: "AUTO_PUBLISH",
    });
  }

  const total =
    pages.length +
    branches.length +
    announcements.length +
    albums.length +
    events.length +
    achievements.length;

  return {
    total,
    pages: pages.length,
    branches: branches.length,
    announcements: announcements.length,
    albums: albums.length,
    events: events.length,
    achievements: achievements.length,
    executedAt: now.toISOString(),
  };
}
