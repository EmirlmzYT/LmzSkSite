"use client";

import Image from "next/image";
import Link from "next/link";
import type { Announcement, Branch, Page, SiteSetting } from "@prisma/client";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPinned,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import { RichContent } from "@/components/site/rich-content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type HomeShowcaseProps = {
  settings: SiteSetting;
  page: Page | null;
  branches: Branch[];
  announcements: Announcement[];
};

type DisplayBranch = Pick<Branch, "id" | "name" | "slug" | "intro">;

type DisplayAnnouncement = {
  id: string;
  title: string;
  excerpt: string | null;
  date: Date;
};

const demoBranches: DisplayBranch[] = [
  {
    id: "demo-geleneksel-okculuk",
    name: "Geleneksel Okçuluk",
    slug: "geleneksel-okculuk",
    intro:
      "Temel duruş, nefes, çekiş ve hedef disipliniyle başlayan; minikler, gençler ve yetişkinler için ayrı seviye grupları bulunan ana branş.",
  },
  {
    id: "demo-olimpik-okculuk",
    name: "Olimpik Okçuluk",
    slug: "olimpik-okculuk",
    intro: "Recurve yay tekniği, nişan rutini ve müsabaka hazırlığı odaklı gelişim programı.",
  },
  {
    id: "demo-kondisyon",
    name: "Sporcu Kondisyonu",
    slug: "sporcu-kondisyonu",
    intro:
      "Denge, core kuvveti, esneklik ve sakatlık önleme çalışmalarıyla okçuluk performansını destekleyen hazırlık alanı.",
  },
  {
    id: "demo-genc-takim",
    name: "Genç Takım",
    slug: "genc-takim",
    intro: "Düzenli ölçüm, antrenman devam takibi ve turnuva hazırlığıyla ilerleyen seçilmiş sporcu grubu.",
  },
];

const demoAnnouncements: DisplayAnnouncement[] = [
  {
    id: "demo-yaz-programi",
    title: "Yaz dönemi okçuluk grupları açıldı",
    excerpt:
      "Salı, Perşembe ve Cumartesi günleri için minik, genç ve yetişkin gruplarında deneme dersi kontenjanları açıldı.",
    date: new Date("2026-06-24"),
  },
  {
    id: "demo-turnuva",
    title: "Genç sporcularımız il müsabakasına hazırlanıyor",
    excerpt: "Temmuz ayındaki hazırlık turnuvası için hedef rutini, nefes kontrolü ve seri atış çalışmaları başladı.",
    date: new Date("2026-06-18"),
  },
  {
    id: "demo-veli-toplantisi",
    title: "Veli bilgilendirme toplantısı Cumartesi günü",
    excerpt: "Yeni dönem programı, ekipman seçimi ve sporcu takip sistemi hakkında kısa bilgilendirme yapılacak.",
    date: new Date("2026-06-12"),
  },
];

const demoPeople = [
  {
    name: "Mert Arslan",
    role: "Başantrenör",
    note: "Geleneksel okçuluk tekniği, duruş analizi ve müsabaka hazırlığı.",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Elif Demir",
    role: "Genç Takım Antrenörü",
    note: "Minik ve genç sporcularda güvenli başlangıç, nefes ve odak rutini.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Deniz Kaya",
    role: "U-15 Sporcusu",
    note: "Haftalık hedef çalışması ve kulüp içi performans ölçüm grubunda.",
    image: "https://randomuser.me/api/portraits/men/75.jpg",
  },
];

const demoGallery = [
  {
    title: "Hedef antrenmanı",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Genç sporcu grubu",
    image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Salon çalışması",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
  },
];

export function HomeShowcase({ settings, page, branches, announcements }: HomeShowcaseProps) {
  const clubName = settings.clubName || "LMZSK Spor Kulübü";
  const displayBranches = branches.length ? branches : demoBranches;
  const displayAnnouncements = announcements.length
    ? announcements.map((announcement) => ({
        id: announcement.id,
        title: announcement.title,
        excerpt: announcement.excerpt,
        date: announcement.publishedAt ?? announcement.createdAt,
      }))
    : demoAnnouncements;
  const primaryAnnouncement = displayAnnouncements[0] ?? null;

  return (
    <section className="page-shell pb-12 pt-4 sm:pb-16 sm:pt-6">
      <div className="layout-rhythm gap-6">
        <HeroSection settings={settings} clubName={clubName} branchCount={displayBranches.length} />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <ClubIntro page={page} />
          <AnnouncementPanel announcement={primaryAnnouncement} announcements={displayAnnouncements} />
        </section>

        <BranchShowcase branches={displayBranches} />
        <PeopleAndGallery />
        <GuideLinks />
      </div>
    </section>
  );
}

function HeroSection({
  settings,
  clubName,
  branchCount,
}: {
  settings: SiteSetting;
  clubName: string;
  branchCount: number;
}) {
  return (
    <section className="home-sport-hero overflow-hidden rounded-[var(--panel-radius)] border border-[var(--border)] shadow-[var(--panel-shadow)]">
      <div className="grid min-h-[34rem] gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(320px,0.72fr)] lg:p-10 xl:p-12">
        <div className="relative z-10 flex min-w-0 flex-col justify-between gap-10">
          <div className="max-w-4xl">
            <Badge>RESMÎ WEB SAYFASI</Badge>
            <h1 className="mt-6 max-w-4xl text-[clamp(2.55rem,6vw,5.4rem)] font-bold leading-[0.98] text-[var(--foreground)]">
              {settings.heroTitle || clubName}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              {settings.heroSubtitle ||
                "Geleneksel okçuluk disipliniyle başlayan, sporcu gelişimini düzenli program ve güçlü kulüp kültürüyle destekleyen modern spor kulübü."}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/on-kayit">
                <Button size="lg" className="gap-2">
                  Deneme dersi için ön kayıt
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/branslar">
                <Button variant="ghost" size="lg" className="gap-2">
                  Branşları Keşfet
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/iletisim">
                <Button variant="ghost" size="lg" className="gap-2">
                  İletişim
                  <MapPinned className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <HeroMetric icon={Trophy} label="Branş" value={`${branchCount} aktif alan`} />
            <HeroMetric icon={Users} label="Sporcu" value="128 kayıtlı sporcu" />
            <HeroMetric icon={ShieldCheck} label="Takip" value="Seviye bazlı program" />
          </div>
        </div>

        <HeroVisual settings={settings} clubName={clubName} />
      </div>
    </section>
  );
}

function HeroVisual({ settings, clubName }: { settings: SiteSetting; clubName: string }) {
  return (
    <aside className="relative z-10 grid content-center gap-4">
      <div className="home-target-stage">
        <div className="home-target-ring">
          <div className="home-logo-plate">
            {settings.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt={clubName}
                width={240}
                height={240}
                unoptimized
                className="h-full w-full object-contain p-4"
              />
            ) : (
              <Trophy className="h-20 w-20 text-[var(--secondary)]" />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        <VisualTag icon={Target} title="Odak" value="Okçuluk" />
        <VisualTag icon={Clock3} title="Ritim" value="3 gün/hafta" />
        <VisualTag icon={CheckCircle2} title="Duruş" value="Disiplin" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {demoGallery.slice(0, 2).map((item) => (
          <figure key={item.title} className="home-photo-tile">
            <Image
              src={item.image}
              alt={item.title}
              width={520}
              height={340}
              unoptimized
              className="h-full w-full object-cover"
            />
            <figcaption>{item.title}</figcaption>
          </figure>
        ))}
      </div>
    </aside>
  );
}

function ClubIntro({ page }: { page: Page | null }) {
  return (
    <article className="panel-card">
      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Kulüp Tanıtımı
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Sporcu gelişimini merkeze alan kulüp yapısı</h2>
          </div>
          <Badge>Panelden Düzenlenebilir</Badge>
        </div>
        <RichContent
          html={page?.content}
          fallback="Anasayfa içeriği panelden düzenlenebilir. Kulübün hikayesi, hedefleri, çalışma kültürü ve sporcu gelişim yaklaşımı bu alanda yayınlanır."
          className="prose max-w-none text-sm leading-7 sm:text-base"
        />
      </div>
    </article>
  );
}

function AnnouncementPanel({
  announcement,
  announcements,
}: {
  announcement: DisplayAnnouncement | null;
  announcements: DisplayAnnouncement[];
}) {
  return (
    <article className="panel-card">
      <div className="relative z-10 flex h-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Son Duyuru
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              {announcement?.title || "Kulüp duyuruları burada vitrinlenir"}
            </h2>
          </div>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
            <BellRing className="h-5 w-5" />
          </div>
        </div>

        <p className="text-sm leading-7 text-[var(--muted)]">
          {announcement?.excerpt ||
            "Yayınlanan duyurular, tarih akışı ve detay metinleriyle burada sade ve okunur şekilde öne çıkar."}
        </p>

        <div className="mt-auto space-y-3">
          {announcements.slice(0, 3).map((item) => (
            <AnnouncementMini key={item.id} announcement={item} />
          ))}
          {!announcements.length ? (
            <div className="rounded-[1.15rem] border border-dashed border-[var(--border)] p-4 text-sm text-[var(--muted)]">
              Henüz yayınlanan duyuru bulunmuyor.
            </div>
          ) : null}
        </div>

        <Link href="/duyurular" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--secondary)]">
          Tüm duyurular
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

function BranchShowcase({ branches }: { branches: DisplayBranch[] }) {
  return (
    <section className="panel-card">
      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Branşlar
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Kulübün aktif spor alanları</h2>
          </div>
          <Link href="/branslar">
            <Button variant="ghost" size="sm" className="gap-2">
              Tümünü Göster
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {branches.length ? (
            branches.slice(0, 4).map((branch, index) => (
              <BranchCard key={branch.id} branch={branch} index={index} />
            ))
          ) : (
            <div className="rounded-[1.35rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)] md:col-span-2 xl:col-span-4">
              Henüz yayınlanan branş bulunmuyor. Panelden ilk branş yayına alındığında bu alan otomatik olarak dolar.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function PeopleAndGallery() {
  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <article className="panel-card">
        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Ekip ve Sporcular
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Sahadan örnek kulüp kadrosu</h2>
          </div>

          <div className="grid gap-4">
            {demoPeople.map((person) => (
              <article key={person.name} className="home-person-row">
                <Image
                  src={person.image}
                  alt={person.name}
                  width={120}
                  height={120}
                  unoptimized
                  className="h-16 w-16 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--primary-strong)]">
                    {person.role}
                  </p>
                  <h3 className="mt-1 text-lg font-bold">{person.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{person.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </article>

      <article className="panel-card">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Antrenman Atmosferi
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Salon, hedef ve takım ritmi</h2>
            </div>
            <Badge>Demo Galeri</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {demoGallery.map((item) => (
              <figure key={item.title} className="home-gallery-card">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={640}
                  height={760}
                  unoptimized
                  className="h-full w-full object-cover"
                />
                <figcaption>{item.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}

function GuideLinks() {
  const links = [
    { title: "Program", copy: "Haftalık antrenman saatlerini görüntüleyin.", href: "/program", icon: CalendarDays },
    { title: "Antrenörler", copy: "Branşlara göre antrenör kadrosunu inceleyin.", href: "/antrenorler", icon: ShieldCheck },
    { title: "S.S.S.", copy: "Kayıt ve süreç sorularına bakın.", href: "/sss", icon: Sparkles },
    { title: "Veli Bilgilendirme", copy: "Veliler için süreç notlarını okuyun.", href: "/veli-bilgilendirme", icon: BellRing },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {links.map((item) => (
        <Link key={item.href} href={item.href} className="home-guide-card group">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
            <item.icon className="h-5 w-5" />
          </div>
          <p className="mt-5 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--muted)]">
            Kulüp Rehberi
          </p>
          <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.copy}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--secondary)]">
            Sayfayı aç
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      ))}
    </section>
  );
}

function HeroMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
}) {
  return (
    <article className="glass-strip rounded-[1.25rem] px-4 py-4">
      <Icon className="h-5 w-5 text-[var(--secondary)]" />
      <p className="mt-4 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-sm font-bold leading-6">{value}</p>
    </article>
  );
}

function VisualTag({
  icon: Icon,
  title,
  value,
}: {
  icon: typeof Target;
  title: string;
  value: string;
}) {
  return (
    <article className="rounded-[1.15rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-4 py-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-[var(--primary-strong)]" />
        <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">{title}</span>
      </div>
      <p className="mt-2 text-sm font-bold">{value}</p>
    </article>
  );
}

function AnnouncementMini({ announcement }: { announcement: DisplayAnnouncement }) {
  return (
    <article className="rounded-[1.15rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_78%,transparent)] px-4 py-3">
      <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        {announcement.date.toLocaleDateString("tr-TR")}
      </p>
      <h3 className="mt-1 line-clamp-2 text-sm font-bold">{announcement.title}</h3>
    </article>
  );
}

function BranchCard({ branch, index }: { branch: DisplayBranch; index: number }) {
  return (
    <Link href={`/branslar/${branch.slug}`} className="home-branch-card group">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-[var(--muted)]">
          Branş {String(index + 1).padStart(2, "0")}
        </span>
        <Target className="h-5 w-5 text-[var(--primary-strong)]" />
      </div>
      <h3 className="mt-5 text-2xl font-bold">{branch.name}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--muted)]">
        {branch.intro || "Antrenör, program ve galeri detaylarıyla zenginleşen branş vitrini."}
      </p>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--secondary)]">
        Detayı aç
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
