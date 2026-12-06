import type {
  Announcement,
  Branch,
  BranchCoach,
  BranchScheduleItem,
  GalleryAlbum,
  GalleryImage,
  MenuItem,
  Page,
  SiteSetting,
} from "@prisma/client";

export type SiteLayoutData = {
  settings: SiteSetting;
  menuItems: MenuItem[];
};

export type BranchWithDetails = Branch & {
  coaches: BranchCoach[];
  scheduleItems: BranchScheduleItem[];
  galleryImages: GalleryImage[];
};

export type AlbumWithImages = GalleryAlbum & {
  images: GalleryImage[];
};

export type SitePageData = {
  page: Page | null;
  layout: SiteLayoutData;
};

export type HomeData = {
  layout: SiteLayoutData;
  page: Page | null;
  featuredBranches: Branch[];
  announcements: Announcement[];
};
