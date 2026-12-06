import { hashPassword } from "@/lib/auth";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const systemPages = [
  { title: "Anasayfa", slug: "anasayfa", systemKey: "HOME" },
  { title: "Hakkımızda", slug: "hakkimizda", systemKey: "ABOUT" },
  { title: "Branşlar", slug: "branslar", systemKey: "BRANCHES" },
  { title: "Duyurular", slug: "duyurular", systemKey: "ANNOUNCEMENTS" },
  { title: "Galeri", slug: "galeri", systemKey: "GALLERY" },
  { title: "İletişim", slug: "iletisim", systemKey: "CONTACT" },
  { title: "Ön Kayıt", slug: "on-kayit", systemKey: "REGISTRATION" },
  { title: "Etkinlikler", slug: "etkinlikler", systemKey: "EVENTS" },
  { title: "Başarılar", slug: "basarilar", systemKey: "ACHIEVEMENTS" },
  { title: "Sıkça Sorulan Sorular", slug: "sss", systemKey: "FAQ" },
  { title: "Veli Bilgilendirme", slug: "veli-bilgilendirme", systemKey: "PARENTS" },
  { title: "Program", slug: "program", systemKey: "PROGRAM" },
  { title: "Antrenörler", slug: "antrenorler", systemKey: "COACHES" },
];

const defaultMenuItems = [
  { label: "Anasayfa", href: "/", order: 0 },
  { label: "Hakkımızda", href: "/hakkimizda", order: 1 },
  { label: "Branşlar", href: "/branslar", order: 2 },
  { label: "Duyurular", href: "/duyurular", order: 3 },
  { label: "Galeri", href: "/galeri", order: 4 },
  { label: "Ön Kayıt", href: "/on-kayit", order: 5 },
  { label: "Etkinlikler", href: "/etkinlikler", order: 6 },
  { label: "İletişim", href: "/iletisim", order: 7 },
];

let bootstrapPromise: Promise<void> | null = null;

export async function ensureBootstrapData() {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap().catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }

  await bootstrapPromise;
}

async function runBootstrap() {
  await prisma.siteSetting.upsert({
    where: { singletonKey: "default" },
    update: {},
    create: {
      singletonKey: "default",
      clubName: "LMZSK Spor Kulübü",
      showClubName: true,
      visualStyle: "SPORTIVE",
      slogan: "Disiplinli spor, güçlü gelecek.",
      primaryColor: "#1bbfcf",
      accentColor: "#0b0f11",
      lightThemeRatio: "80/20",
      darkThemeRatio: "80/20",
      whatsappPhone: null,
    },
  });

  for (const page of systemPages) {
    await prisma.page.upsert({
      where: { systemKey: page.systemKey },
      update: {
        title: page.title,
        slug: page.slug,
        isSystem: true,
        systemKey: page.systemKey,
      },
      create: {
        title: page.title,
        slug: page.slug,
        status: "PUBLISHED",
        publishedAt: new Date(),
        isSystem: true,
        systemKey: page.systemKey,
      },
    });
  }

  for (const menuItem of defaultMenuItems) {
    const exists = await prisma.menuItem.findFirst({
      where: {
        OR: [
          { href: menuItem.href },
          { label: menuItem.label },
          { href: menuItem.href === "/iletisim" ? "/iletişim" : menuItem.href },
        ],
      },
    });

    if (exists) {
      await prisma.menuItem.update({
        where: { id: exists.id },
        data: {
          label: menuItem.label,
          href: menuItem.href,
          itemType: "SYSTEM_ROUTE",
          order: menuItem.order,
          isVisible: true,
        },
      });
      continue;
    }

    await prisma.menuItem.create({
      data: {
        label: menuItem.label,
        href: menuItem.href,
        itemType: "SYSTEM_ROUTE",
        order: menuItem.order,
        isVisible: true,
      },
    });
  }

  const defaultBranchSlug = slugify("Geleneksel Okçuluk");
  await prisma.branch.upsert({
    where: { slug: defaultBranchSlug },
    update: {},
    create: {
      name: "Geleneksel Okçuluk",
      slug: defaultBranchSlug,
      status: "PUBLISHED",
      publishedAt: new Date(),
      intro: "",
    },
  });

  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: {
      role: "KULUP_YONETICISI",
      name: env.ADMIN_NAME,
    },
    create: {
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      role: "KULUP_YONETICISI",
      passwordHash: await hashPassword(env.ADMIN_PASSWORD),
    },
  });
}
