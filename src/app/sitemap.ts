import type { MetadataRoute } from "next";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.SITE_URL.replace(/\/$/, "");

  const [pages, branches, announcements, albums, events, achievements] = await Promise.all([
    prisma.page.findMany({
      where: { status: "PUBLISHED", slug: { not: "anasayfa" } },
      select: { slug: true, updatedAt: true, isSystem: true },
    }),
    prisma.branch.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.announcement.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.galleryAlbum.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.event.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.achievement.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date() },
    { url: `${base}/program`, lastModified: new Date() },
    { url: `${base}/veli-bilgilendirme`, lastModified: new Date() },
    { url: `${base}/veli/panel`, lastModified: new Date() },
  ];

  const pageRoutes: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${base}/${page.slug}`,
    lastModified: page.updatedAt,
  }));

  const branchRoutes: MetadataRoute.Sitemap = branches.map((branch) => ({
    url: `${base}/branslar/${branch.slug}`,
    lastModified: branch.updatedAt,
  }));

  const announcementRoutes: MetadataRoute.Sitemap = announcements.map((item) => ({
    url: `${base}/duyurular#${item.slug}`,
    lastModified: item.updatedAt,
  }));

  const albumRoutes: MetadataRoute.Sitemap = albums.map((item) => ({
    url: `${base}/galeri#${item.slug}`,
    lastModified: item.updatedAt,
  }));

  const eventRoutes: MetadataRoute.Sitemap = events.map((item) => ({
    url: `${base}/etkinlikler#${item.slug}`,
    lastModified: item.updatedAt,
  }));

  const achievementRoutes: MetadataRoute.Sitemap = achievements.map((item) => ({
    url: `${base}/basarilar#${item.slug}`,
    lastModified: item.updatedAt,
  }));

  return [
    ...staticRoutes,
    ...pageRoutes,
    ...branchRoutes,
    ...announcementRoutes,
    ...albumRoutes,
    ...eventRoutes,
    ...achievementRoutes,
  ];
}
