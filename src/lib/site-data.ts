import { ensureBootstrapData } from "@/lib/bootstrap";
import { prisma } from "@/lib/prisma";

export async function getSiteLayoutData() {
  await ensureBootstrapData();

  const [settings, menuItems, systemPages] = await Promise.all([
    prisma.siteSetting.findUnique({
      where: { singletonKey: "default" },
    }),
    prisma.menuItem.findMany({
      where: { isVisible: true },
      include: {
        page: {
          select: {
            status: true,
          },
        },
        branch: {
          select: {
            status: true,
          },
        },
      },
      orderBy: { order: "asc" },
    }),
    prisma.page.findMany({
      where: { isSystem: true },
      select: { slug: true, status: true },
    }),
  ]);

  if (!settings) {
    throw new Error("Site ayarları bulunamadı.");
  }

  const systemPageMap = new Map(systemPages.map((page) => [page.slug, page.status]));
  const visibleMenuItems = menuItems.filter((item) => {
    if (item.pageId) {
      return item.page?.status === "PUBLISHED";
    }

    if (item.branchId) {
      return item.branch?.status === "PUBLISHED";
    }

    if (item.href === "/") {
      return true;
    }

    const systemSlug = item.href.startsWith("/") ? item.href.slice(1) : "";
    if (systemPageMap.has(systemSlug)) {
      return systemPageMap.get(systemSlug) === "PUBLISHED";
    }

    return true;
  });

  return { settings, menuItems: visibleMenuItems };
}

export async function getHomeData() {
  await ensureBootstrapData();

  const layout = await getSiteLayoutData();
  const [page, featuredBranches, announcements] = await Promise.all([
    prisma.page.findFirst({
      where: { slug: "anasayfa", status: "PUBLISHED" },
    }),
    prisma.branch.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.announcement.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
  ]);

  return { layout, page, featuredBranches, announcements };
}

export async function getSystemPageBySlug(slug: string) {
  await ensureBootstrapData();
  const layout = await getSiteLayoutData();

  const page = await prisma.page.findFirst({
    where: { slug, status: "PUBLISHED" },
  });

  return { page, layout };
}

export async function getCustomPageBySlug(slug: string) {
  await ensureBootstrapData();

  return prisma.page.findFirst({
    where: {
      slug,
      isSystem: false,
      status: "PUBLISHED",
    },
  });
}

export async function getPublishedBranches() {
  await ensureBootstrapData();

  return prisma.branch.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getPublishedBranchesWithDetails() {
  await ensureBootstrapData();

  return prisma.branch.findMany({
    where: { status: "PUBLISHED" },
    include: {
      coaches: { orderBy: { order: "asc" } },
      scheduleItems: { orderBy: { order: "asc" } },
      galleryImages: {
        where: { status: "PUBLISHED" },
        orderBy: { order: "asc" },
      },
    },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getBranchBySlug(slug: string) {
  await ensureBootstrapData();

  return prisma.branch.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    include: {
      coaches: { orderBy: { order: "asc" } },
      scheduleItems: { orderBy: { order: "asc" } },
      galleryImages: {
        where: { status: "PUBLISHED" },
        orderBy: { order: "asc" },
      },
    },
  });
}

export async function getPublishedAnnouncements() {
  await ensureBootstrapData();

  return prisma.announcement.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getPublishedAlbums() {
  await ensureBootstrapData();

  return prisma.galleryAlbum.findMany({
    where: { status: "PUBLISHED" },
    include: {
      images: {
        where: { status: "PUBLISHED" },
        orderBy: { order: "asc" },
      },
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function getPublishedEvents() {
  await ensureBootstrapData();

  return prisma.event.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ eventDate: "asc" }, { createdAt: "desc" }],
  });
}

export async function getPublishedAchievements() {
  await ensureBootstrapData();

  return prisma.achievement.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ achievementDate: "desc" }, { createdAt: "desc" }],
  });
}
