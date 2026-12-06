import { prisma } from "@/lib/prisma";
import type {
  PublishStatus,
  RevisionOperation,
  ScheduleContentType,
} from "@/lib/constants";
import type { ContentRevisionItem } from "@/types/admin";

type WorkflowFieldsInput = {
  status: PublishStatus;
  scheduledPublishAt?: string | Date | null;
  previousPublishedAt?: Date | string | null;
};

type RestoreParams = {
  contentType: ScheduleContentType;
  contentId: string;
  revisionId: string;
  createdById?: string | null;
};

function toDate(value: Date | string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function inferRevisionOperation(
  previousStatus: string | null | undefined,
  nextStatus: PublishStatus,
  isCreate: boolean,
): RevisionOperation {
  if (isCreate) return "CREATE";
  if (nextStatus === "IN_REVIEW" && previousStatus !== "IN_REVIEW") return "SUBMIT_REVIEW";
  if (nextStatus === "APPROVED" && previousStatus !== "APPROVED") return "APPROVE";
  if (nextStatus === "PUBLISHED" && previousStatus !== "PUBLISHED") return "PUBLISH";
  if (previousStatus === "PUBLISHED" && nextStatus !== "PUBLISHED") return "UNPUBLISH";
  return "UPDATE";
}

function inferChangeSummary(operation: RevisionOperation) {
  if (operation === "CREATE") return "İlk kayıt oluşturuldu.";
  if (operation === "SUBMIT_REVIEW") return "İçerik incelemeye gönderildi.";
  if (operation === "APPROVE") return "İçerik onaylandı.";
  if (operation === "PUBLISH") return "İçerik yayına alındı.";
  if (operation === "UNPUBLISH") return "İçerik yayından geri çekildi.";
  if (operation === "ROLLBACK") return "Seçilen revizyona geri dönüldü.";
  if (operation === "AUTO_PUBLISH") return "Planlı yayın otomatik olarak tamamlandı.";
  return "İçerik güncellendi.";
}

export function buildWorkflowFields({
  status,
  scheduledPublishAt,
  previousPublishedAt,
}: WorkflowFieldsInput) {
  const nextScheduledAt = status === "APPROVED" ? toDate(scheduledPublishAt) : null;
  const currentPublishedAt = toDate(previousPublishedAt);
  const nextPublishedAt = status === "PUBLISHED" ? currentPublishedAt ?? new Date() : null;

  return {
    status,
    scheduledPublishAt: nextScheduledAt,
    publishedAt: nextPublishedAt,
  };
}

export function getRevisionOperation(
  previousStatus: string | null | undefined,
  nextStatus: PublishStatus,
  isCreate: boolean,
) {
  return inferRevisionOperation(previousStatus, nextStatus, isCreate);
}

async function readContentRecord(contentType: ScheduleContentType, contentId: string) {
  if (contentType === "PAGE") {
    return prisma.page.findUnique({
      where: { id: contentId },
    });
  }

  if (contentType === "BRANCH") {
    return prisma.branch.findUnique({
      where: { id: contentId },
      include: {
        coaches: { orderBy: { order: "asc" } },
        scheduleItems: { orderBy: { order: "asc" } },
        galleryImages: { orderBy: { order: "asc" } },
      },
    });
  }

  if (contentType === "ANNOUNCEMENT") {
    return prisma.announcement.findUnique({
      where: { id: contentId },
    });
  }

  if (contentType === "GALLERY_ALBUM") {
    return prisma.galleryAlbum.findUnique({
      where: { id: contentId },
      include: {
        images: { orderBy: { order: "asc" } },
      },
    });
  }

  if (contentType === "EVENT") {
    return prisma.event.findUnique({
      where: { id: contentId },
    });
  }

  return prisma.achievement.findUnique({
    where: { id: contentId },
  });
}

function getContentTitle(contentType: ScheduleContentType, record: unknown) {
  if (!record || typeof record !== "object") return "İçerik";

  if (contentType === "BRANCH" && "name" in record && typeof record.name === "string") {
    return record.name;
  }

  if ("title" in record && typeof record.title === "string") {
    return record.title;
  }

  return "İçerik";
}

function getContentStatus(record: unknown): PublishStatus {
  if (
    !record ||
    typeof record !== "object" ||
    !("status" in record) ||
    typeof record.status !== "string"
  ) {
    return "DRAFT";
  }

  if (
    record.status === "IN_REVIEW" ||
    record.status === "APPROVED" ||
    record.status === "PUBLISHED"
  ) {
    return record.status;
  }

  return "DRAFT";
}

async function createRevisionRecord({
  contentType,
  contentId,
  createdById,
  operation,
  changeSummary,
}: {
  contentType: ScheduleContentType;
  contentId: string;
  createdById?: string | null;
  operation: RevisionOperation;
  changeSummary?: string | null;
}) {
  const record = await readContentRecord(contentType, contentId);
  if (!record) {
    throw new Error("Revizyon için içerik bulunamadı.");
  }

  const latestRevision = await prisma.contentRevision.findFirst({
    where: { contentType, contentId },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  return prisma.contentRevision.create({
    data: {
      contentType,
      contentId,
      version: (latestRevision?.version ?? 0) + 1,
      title: getContentTitle(contentType, record),
      status: getContentStatus(record),
      operation,
      changeSummary: changeSummary ?? inferChangeSummary(operation),
      snapshotJson: JSON.stringify(record),
      createdById: createdById ?? null,
    },
  });
}

export async function createContentRevision(params: {
  contentType: ScheduleContentType;
  contentId: string;
  createdById?: string | null;
  operation: RevisionOperation;
  changeSummary?: string | null;
}) {
  return createRevisionRecord(params);
}

export async function listContentRevisions(
  contentType: ScheduleContentType,
  contentId: string,
): Promise<ContentRevisionItem[]> {
  const revisions = await prisma.contentRevision.findMany({
    where: { contentType, contentId },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: [{ version: "desc" }, { createdAt: "desc" }],
    take: 20,
  });

  return revisions.map((revision) => ({
    id: revision.id,
    contentType: revision.contentType as ScheduleContentType,
    contentId: revision.contentId,
    version: revision.version,
    title: revision.title,
    status:
      revision.status === "IN_REVIEW" ||
      revision.status === "APPROVED" ||
      revision.status === "PUBLISHED"
        ? revision.status
        : "DRAFT",
    operation: revision.operation as RevisionOperation,
    changeSummary: revision.changeSummary,
    createdAt: revision.createdAt.toISOString(),
    createdBy: revision.createdBy,
  }));
}

async function restorePageSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  return prisma.page.update({
    where: { id: contentId },
    data: {
      title: String(snapshot.title ?? ""),
      slug: String(snapshot.slug ?? ""),
      summary: typeof snapshot.summary === "string" ? snapshot.summary : null,
      content: String(snapshot.content ?? ""),
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
      isSystem: Boolean(snapshot.isSystem),
      systemKey: typeof snapshot.systemKey === "string" ? snapshot.systemKey : null,
    },
  });
}

async function restoreAnnouncementSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  return prisma.announcement.update({
    where: { id: contentId },
    data: {
      title: String(snapshot.title ?? ""),
      slug: String(snapshot.slug ?? ""),
      excerpt: typeof snapshot.excerpt === "string" ? snapshot.excerpt : null,
      content: String(snapshot.content ?? ""),
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
    },
  });
}

async function restoreBranchSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  const coaches = Array.isArray(snapshot.coaches) ? snapshot.coaches : [];
  const scheduleItems = Array.isArray(snapshot.scheduleItems) ? snapshot.scheduleItems : [];
  const galleryImages = Array.isArray(snapshot.galleryImages) ? snapshot.galleryImages : [];

  return prisma.branch.update({
    where: { id: contentId },
    data: {
      name: String(snapshot.name ?? ""),
      slug: String(snapshot.slug ?? ""),
      intro: String(snapshot.intro ?? ""),
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
      coaches: {
        deleteMany: {},
        create: coaches.map((coach, index) => ({
          name: String((coach as Record<string, unknown>).name ?? ""),
          title:
            typeof (coach as Record<string, unknown>).title === "string"
              ? String((coach as Record<string, unknown>).title)
              : null,
          bio: String((coach as Record<string, unknown>).bio ?? ""),
          photoUrl:
            typeof (coach as Record<string, unknown>).photoUrl === "string"
              ? String((coach as Record<string, unknown>).photoUrl)
              : null,
          order:
            typeof (coach as Record<string, unknown>).order === "number"
              ? Number((coach as Record<string, unknown>).order)
              : index,
        })),
      },
      scheduleItems: {
        deleteMany: {},
        create: scheduleItems.map((item, index) => ({
          dayLabel: String((item as Record<string, unknown>).dayLabel ?? ""),
          startTime: String((item as Record<string, unknown>).startTime ?? ""),
          endTime: String((item as Record<string, unknown>).endTime ?? ""),
          location:
            typeof (item as Record<string, unknown>).location === "string"
              ? String((item as Record<string, unknown>).location)
              : null,
          note:
            typeof (item as Record<string, unknown>).note === "string"
              ? String((item as Record<string, unknown>).note)
              : null,
          order:
            typeof (item as Record<string, unknown>).order === "number"
              ? Number((item as Record<string, unknown>).order)
              : index,
        })),
      },
      galleryImages: {
        deleteMany: {},
        create: galleryImages.map((image, index) => ({
          title:
            typeof (image as Record<string, unknown>).title === "string"
              ? String((image as Record<string, unknown>).title)
              : null,
          url: String((image as Record<string, unknown>).url ?? ""),
          alt:
            typeof (image as Record<string, unknown>).alt === "string"
              ? String((image as Record<string, unknown>).alt)
              : null,
          caption:
            typeof (image as Record<string, unknown>).caption === "string"
              ? String((image as Record<string, unknown>).caption)
              : null,
          order:
            typeof (image as Record<string, unknown>).order === "number"
              ? Number((image as Record<string, unknown>).order)
              : index,
          status:
            (image as Record<string, unknown>).status === "IN_REVIEW" ||
            (image as Record<string, unknown>).status === "APPROVED" ||
            (image as Record<string, unknown>).status === "PUBLISHED"
              ? String((image as Record<string, unknown>).status)
              : "DRAFT",
        })),
      },
    },
    include: {
      coaches: { orderBy: { order: "asc" } },
      scheduleItems: { orderBy: { order: "asc" } },
      galleryImages: { orderBy: { order: "asc" } },
    },
  });
}

async function restoreAlbumSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  const images = Array.isArray(snapshot.images) ? snapshot.images : [];

  return prisma.galleryAlbum.update({
    where: { id: contentId },
    data: {
      title: String(snapshot.title ?? ""),
      slug: String(snapshot.slug ?? ""),
      description: typeof snapshot.description === "string" ? snapshot.description : null,
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      category: typeof snapshot.category === "string" ? snapshot.category : "GENERAL",
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
      order: typeof snapshot.order === "number" ? Number(snapshot.order) : 0,
      images: {
        deleteMany: {},
        create: images.map((image, index) => ({
          title:
            typeof (image as Record<string, unknown>).title === "string"
              ? String((image as Record<string, unknown>).title)
              : null,
          url: String((image as Record<string, unknown>).url ?? ""),
          alt:
            typeof (image as Record<string, unknown>).alt === "string"
              ? String((image as Record<string, unknown>).alt)
              : null,
          caption:
            typeof (image as Record<string, unknown>).caption === "string"
              ? String((image as Record<string, unknown>).caption)
              : null,
          order:
            typeof (image as Record<string, unknown>).order === "number"
              ? Number((image as Record<string, unknown>).order)
              : index,
          status:
            (image as Record<string, unknown>).status === "IN_REVIEW" ||
            (image as Record<string, unknown>).status === "APPROVED" ||
            (image as Record<string, unknown>).status === "PUBLISHED"
              ? String((image as Record<string, unknown>).status)
              : "DRAFT",
        })),
      },
    },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });
}

async function restoreEventSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  return prisma.event.update({
    where: { id: contentId },
    data: {
      title: String(snapshot.title ?? ""),
      slug: String(snapshot.slug ?? ""),
      excerpt: typeof snapshot.excerpt === "string" ? snapshot.excerpt : null,
      content: String(snapshot.content ?? ""),
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      eventDate: toDate(snapshot.eventDate as string | null) ?? new Date(),
      location: typeof snapshot.location === "string" ? snapshot.location : null,
      registrationUrl:
        typeof snapshot.registrationUrl === "string" ? snapshot.registrationUrl : null,
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
    },
  });
}

async function restoreAchievementSnapshot(contentId: string, snapshot: Record<string, unknown>) {
  return prisma.achievement.update({
    where: { id: contentId },
    data: {
      title: String(snapshot.title ?? ""),
      slug: String(snapshot.slug ?? ""),
      excerpt: typeof snapshot.excerpt === "string" ? snapshot.excerpt : null,
      content: String(snapshot.content ?? ""),
      coverUrl: typeof snapshot.coverUrl === "string" ? snapshot.coverUrl : null,
      achievementDate: toDate(snapshot.achievementDate as string | null),
      category: typeof snapshot.category === "string" ? snapshot.category : null,
      athleteOrTeam:
        typeof snapshot.athleteOrTeam === "string" ? snapshot.athleteOrTeam : null,
      status: getContentStatus(snapshot),
      scheduledPublishAt: toDate(snapshot.scheduledPublishAt as string | null),
      publishedAt: toDate(snapshot.publishedAt as string | null),
    },
  });
}

export async function restoreContentRevision({
  contentType,
  contentId,
  revisionId,
  createdById,
}: RestoreParams) {
  const revision = await prisma.contentRevision.findFirst({
    where: {
      id: revisionId,
      contentType,
      contentId,
    },
  });

  if (!revision) {
    throw new Error("Revizyon bulunamadı.");
  }

  const snapshot = JSON.parse(revision.snapshotJson) as Record<string, unknown>;

  if (contentType === "PAGE") {
    await restorePageSnapshot(contentId, snapshot);
  } else if (contentType === "BRANCH") {
    await restoreBranchSnapshot(contentId, snapshot);
  } else if (contentType === "ANNOUNCEMENT") {
    await restoreAnnouncementSnapshot(contentId, snapshot);
  } else if (contentType === "GALLERY_ALBUM") {
    await restoreAlbumSnapshot(contentId, snapshot);
  } else if (contentType === "EVENT") {
    await restoreEventSnapshot(contentId, snapshot);
  } else {
    await restoreAchievementSnapshot(contentId, snapshot);
  }

  await createRevisionRecord({
    contentType,
    contentId,
    createdById,
    operation: "ROLLBACK",
    changeSummary: `v${revision.version} revizyonuna geri dönüldü.`,
  });
}
