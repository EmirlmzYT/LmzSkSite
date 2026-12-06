import { notFound } from "next/navigation";
import { CalendarClock, MapPin, Ticket } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedEvents, getSystemPageBySlug } from "@/lib/site-data";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Etkinlikler",
    description:
      "Kulübün yaklaşan ve tamamlanan etkinliklerini tek sayfada takip edin. Tarih, konum ve başvuru bağlantılarıyla güncel akış.",
    path: "/etkinlikler",
  });
}

export default async function EventsPage() {
  const [{ page }, events] = await Promise.all([
    getSystemPageBySlug("etkinlikler"),
    getPublishedEvents(),
  ]);

  if (!page) {
    notFound();
  }

  const now = new Date();
  const upcoming = events.filter((item) => new Date(item.eventDate).getTime() >= now.getTime());
  const past = events.filter((item) => new Date(item.eventDate).getTime() < now.getTime());

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Etkinlik Takvimi"
          title="Etkinlikler"
          description={
            <RichContent
              html={page.content}
              fallback="Kulüp etkinliklerini tarih sırasıyla buradan takip edebilirsiniz."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: CalendarClock, label: "Toplam Etkinlik", value: String(events.length), hint: "Yayındaki kayıtlar" },
            { icon: Ticket, label: "Yaklaşan", value: String(upcoming.length), hint: "Tarih sırası" },
          ]}
        />

        <section className="grid gap-4">
          <h2 className="text-xl font-semibold sm:text-2xl">Yaklaşan Etkinlikler</h2>
          {upcoming.length ? (
            upcoming.map((event) => (
              <article key={event.id} className="panel-card">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  {new Date(event.eventDate).toLocaleDateString("tr-TR", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <h3 className="mt-2 text-xl font-bold">{event.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  {event.excerpt || "Etkinlik detayları aşağıda yer alır."}
                </p>
                {event.location ? (
                  <p className="mt-2 inline-flex items-center gap-2 text-sm text-[var(--muted)]">
                    <MapPin className="h-4 w-4" />
                    {event.location}
                  </p>
                ) : null}
                {event.registrationUrl ? (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_78%,transparent)] px-4 py-2 text-sm font-semibold hover:border-[var(--border-strong)]"
                  >
                    Kayıt bağlantısı
                  </a>
                ) : null}
                <RichContent
                  html={event.content}
                  className="prose mt-5 max-w-none text-sm text-[var(--foreground)]"
                />
              </article>
            ))
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Yaklaşan etkinlik bulunmuyor.</p>
            </article>
          )}
        </section>

        <section className="grid gap-4">
          <h2 className="text-xl font-semibold sm:text-2xl">Geçmiş Etkinlikler</h2>
          {past.length ? (
            past.map((event) => (
              <article key={event.id} className="panel-card">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  {new Date(event.eventDate).toLocaleDateString("tr-TR")}
                </p>
                <h3 className="mt-2 text-xl font-bold">{event.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  {event.excerpt || "Etkinlik kaydı yayında."}
                </p>
              </article>
            ))
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Geçmiş etkinlik kaydı yok.</p>
            </article>
          )}
        </section>
      </div>
    </section>
  );
}
