import Image from "next/image";
import { notFound } from "next/navigation";
import { CalendarDays, Clock3, MapPin, ShieldUser } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getBranchBySlug } from "@/lib/site-data";

type BranchDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BranchDetailPage({ params }: BranchDetailPageProps) {
  const { slug } = await params;
  const branch = await getBranchBySlug(slug);

  if (!branch) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Branş Detayı"
          title={branch.name}
          description={
            <RichContent
              html={branch.intro}
              fallback="Branş tanıtımı panelden girilebilir."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            branch.coverUrl ? (
              <div className="overflow-hidden rounded-[1.45rem] border border-[var(--border)]">
                <Image
                  src={branch.coverUrl}
                  alt={branch.name}
                  width={1600}
                  height={720}
                  unoptimized
                  className="h-52 w-full object-cover sm:h-64"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Branş Sunumu
                </p>
                <p className="text-sm leading-7 text-[var(--muted)]">
                  Kapak görseli eklendiğinde bu alan daha da güçlü bir vitrine dönüşür. Şu an
                  mevcut içeriklerle premium detay akışı aktif durumda.
                </p>
              </div>
            )
          }
          metrics={[
            { label: "Antrenör", value: String(branch.coaches.length), hint: "Branşa atanan ekip", icon: ShieldUser },
            { label: "Program", value: String(branch.scheduleItems.length), hint: "Planlı seans girişi", icon: CalendarDays },
            { label: "Galeri", value: String(branch.galleryImages.length), hint: "Yayınlanmış görsel", icon: MapPin },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="panel-card">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Teknik Ekip
            </p>
            <h2 className="mb-5 mt-2 text-xl font-semibold sm:text-2xl">Antrenörler</h2>
            <div className="grid gap-3">
              {branch.coaches.length ? (
                branch.coaches.map((coach) => (
                  <div
                    key={coach.id}
                    className="rounded-[1.35rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_80%,transparent)] p-5"
                  >
                    <p className="font-semibold">{coach.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{coach.title || "Antrenör"}</p>
                    <RichContent
                      html={coach.bio}
                      className="prose mt-3 max-w-none text-sm text-[var(--foreground)]"
                    />
                  </div>
                ))
              ) : (
                <p className="text-sm text-[var(--muted)]">Henüz antrenör bilgisi eklenmedi.</p>
              )}
            </div>
          </article>

          <article className="panel-card">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Seans Akışı
            </p>
            <h2 className="mb-5 mt-2 text-xl font-semibold sm:text-2xl">Antrenman Programı</h2>
            <div className="grid gap-3">
              {branch.scheduleItems.length ? (
                branch.scheduleItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[1.35rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_80%,transparent)] p-5"
                  >
                    <p className="font-semibold">{item.dayLabel}</p>
                    <p className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--muted)]">
                      <Clock3 className="h-4 w-4" />
                      {item.startTime} - {item.endTime}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm text-[var(--muted)]">
                      <MapPin className="h-4 w-4" />
                      {item.location || "Salon bilgisi bekleniyor."}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[var(--muted)]">Henüz program eklenmedi.</p>
              )}
            </div>
          </article>
        </div>

        <article className="panel-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Görsel Alan
              </p>
              <h2 className="mt-2 text-xl font-semibold sm:text-2xl">Branş Galerisi</h2>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
              {branch.galleryImages.length} Görsel
            </span>
          </div>

          {branch.galleryImages.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {branch.galleryImages.map((image, index) => (
                <Image
                  key={image.id}
                  src={image.url}
                  alt={image.alt || image.title || branch.name}
                  width={1200}
                  height={900}
                  unoptimized
                  className={`w-full rounded-2xl border border-[var(--border)] object-cover ${
                    index % 5 === 0 ? "h-72" : index % 2 === 0 ? "h-56" : "h-64"
                  }`}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">Branş galerisi henüz boş.</p>
          )}
        </article>
      </div>
    </section>
  );
}
