import { prisma } from "@/lib/prisma";
import { ensureBootstrapData } from "@/lib/bootstrap";
import type { AuthUser } from "@/lib/auth";
import { getAnalyticsSummary } from "@/lib/analytics";

export async function getAdminDashboardData(currentUser: AuthUser) {
  await ensureBootstrapData();

  const [
    settings,
    pages,
    menuItems,
    branches,
    announcements,
    albums,
    events,
    achievements,
    trialApplications,
    mediaAssets,
    users,
    contactMessages,
    branchCapacities,
    analyticsSummary,
    notificationLogs,
  ] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { singletonKey: "default" } }),
    prisma.page.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.menuItem.findMany({ orderBy: { order: "asc" } }),
    prisma.branch.findMany({
      include: {
        coaches: { orderBy: { order: "asc" } },
        scheduleItems: { orderBy: { order: "asc" } },
        galleryImages: { orderBy: { order: "asc" } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.galleryAlbum.findMany({
      include: {
        images: { orderBy: { order: "asc" } },
      },
      orderBy: { order: "asc" },
    }),
    prisma.event.findMany({ orderBy: [{ eventDate: "asc" }, { createdAt: "desc" }] }),
    prisma.achievement.findMany({ orderBy: [{ achievementDate: "desc" }, { createdAt: "desc" }] }),
    prisma.trialApplication.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.branchCapacity.findMany({
      include: {
        branch: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    getAnalyticsSummary(),
    prisma.notificationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  if (!settings) {
    throw new Error("Site ayarları bulunamadı.");
  }

  return {
    currentUser,
    settings,
    pages,
    menuItems,
    branches,
    announcements,
    albums,
    events,
    achievements,
    trialApplications,
    mediaAssets,
    users,
    contactMessages,
    branchCapacities,
    analyticsSummary,
    notificationLogs,
  };
}
