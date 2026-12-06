import { notFound } from "next/navigation";
import { BellRing, CalendarDays } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getPublishedAnnouncements, getSystemPageBySlug } from "@/lib/site-data";

export const metadata = {
  title: "Duyurular",
};

export default async function AnnouncementsPage() {
  const [{ page }, announcements] = await Promise.all([
    getSystemPageBySlug("duyurular"),
    getPublishedAnnouncements(),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Kulüp Güncellemeleri"
          title="Duyurular"
          description={
            <RichContent
              html={page.content}
              fallback="Duyuru sayfası açıklaması panelden düzenlenebilir."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Yayın Adedi
              </p>
              <p className="text-3xl font-bold sm:text-4xl">{announcements.length}</p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                Yalnızca yayında olan duyurular bu listede gösterilir.
              </p>
            </div>
          }
          metrics={[
            { label: "Akış", value: "Planlı ve yönetilebilir", hint: "Takvime göre yayın", icon: CalendarDays },
            { label: "İletişim", value: "Net duyuru ritmi", hint: "Kurumsal bildirim merkezi", icon: BellRing },
          ]}
        />

        <div className="grid gap-4">
          {announcements.length ? (
            announcements.map((announcement, index) => {
              const publishDate = announcement.publishedAt ?? announcement.createdAt;

              return (
                <article key={announcement.id} className="panel-card">
                  <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
                    <div className="flex items-start">
                      <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.15rem] bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
                        {index % 2 === 0 ? (
                          <BellRing className="h-5 w-5" />
                        ) : (
                          <CalendarDays className="h-5 w-5" />
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                        {new Date(publishDate).toLocaleDateString("tr-TR")}
                      </p>
                      <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{announcement.title}</h2>
                      <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                        {announcement.excerpt || "Detay panelden düzenlenebilir."}
                      </p>
                      <RichContent
                        html={announcement.content}
                        className="prose mt-5 max-w-none text-sm text-[var(--foreground)]"
                      />
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Yayınlanmış duyuru bulunmuyor.</p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
