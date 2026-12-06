import { notFound } from "next/navigation";
import { Award, Medal, Users } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedAchievements, getSystemPageBySlug } from "@/lib/site-data";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Başarılar",
    description:
      "Kulübün sporcu ve takım başarılarını tarih ve kategori kırılımıyla inceleyin.",
    path: "/basarilar",
  });
}

export default async function AchievementsPage() {
  const [{ page }, achievements] = await Promise.all([
    getSystemPageBySlug("basarilar"),
    getPublishedAchievements(),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Kulüp Başarı Arşivi"
          title="Başarılar"
          description={
            <RichContent
              html={page.content}
              fallback="Kulübün güncel başarılarını burada yayınlıyoruz."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: Medal, label: "Toplam Başarı", value: String(achievements.length), hint: "Yayındaki kayıtlar" },
            {
              icon: Users,
              label: "Takım/Sporcu",
              value: String(achievements.filter((item) => item.athleteOrTeam).length),
              hint: "İsim alanı dolu kayıtlar",
            },
            { icon: Award, label: "Kategori", value: "Dinamik", hint: "Panelden düzenlenebilir" },
          ]}
        />

        <div className="grid gap-4">
          {achievements.length ? (
            achievements.map((item) => (
              <article key={item.id} className="panel-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                    {item.achievementDate
                      ? new Date(item.achievementDate).toLocaleDateString("tr-TR")
                      : "Tarih bilgisi bekleniyor"}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {item.category ? (
                      <span className="rounded-full border border-[var(--border)] px-2.5 py-1 font-semibold">
                        {item.category}
                      </span>
                    ) : null}
                    {item.athleteOrTeam ? (
                      <span className="rounded-full border border-[var(--border)] px-2.5 py-1 font-semibold">
                        {item.athleteOrTeam}
                      </span>
                    ) : null}
                  </div>
                </div>
                <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{item.title}</h2>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  {item.excerpt || "Başarı kaydı detayları aşağıdadır."}
                </p>
                <RichContent
                  html={item.content}
                  className="prose mt-4 max-w-none text-sm text-[var(--foreground)]"
                />
              </article>
            ))
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Yayınlanan başarı kaydı bulunmuyor.</p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
