import { notFound } from "next/navigation";
import { GraduationCap, ShieldCheck, Users } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedBranchesWithDetails, getSystemPageBySlug } from "@/lib/site-data";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Antrenörler",
    description:
      "Branşlara göre antrenör kadrosunu, unvan bilgilerini ve biyografi notlarını inceleyin.",
    path: "/antrenorler",
  });
}

export default async function CoachesPage() {
  const [{ page }, branches] = await Promise.all([
    getSystemPageBySlug("antrenorler"),
    getPublishedBranchesWithDetails(),
  ]);

  if (!page) {
    notFound();
  }

  const coachCount = branches.reduce((sum, branch) => sum + branch.coaches.length, 0);

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Teknik Kadro"
          title="Antrenörler"
          description={
            <RichContent
              html={page.content}
              fallback="Branşlarımızda görev alan antrenör ekibini bu sayfadan inceleyebilirsiniz."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: Users, label: "Toplam Antrenör", value: String(coachCount), hint: "Yayındaki branş kayıtları" },
            { icon: GraduationCap, label: "Branş", value: String(branches.length), hint: "Aktif vitrin sayısı" },
            { icon: ShieldCheck, label: "Kademe", value: "Dijital takip", hint: "Panelden yönetim" },
          ]}
        />

        <div className="grid gap-4">
          {branches.length ? (
            branches.map((branch) => (
              <article key={branch.id} className="panel-card">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Branş
                </p>
                <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{branch.name}</h2>
                {branch.coaches.length ? (
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {branch.coaches.map((coach) => (
                      <article
                        key={coach.id}
                        className="rounded-[1.2rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_82%,transparent)] p-4"
                      >
                        <h3 className="text-lg font-semibold">{coach.name}</h3>
                        <p className="text-sm text-[var(--muted)]">{coach.title || "Antrenör"}</p>
                        <RichContent
                          html={coach.bio}
                          fallback="Biyografi bilgisi yakında eklenecek."
                          className="prose mt-3 max-w-none text-sm text-[var(--foreground)]"
                        />
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[var(--muted)]">
                    Bu branş için henüz antrenör bilgisi eklenmemiş.
                  </p>
                )}
              </article>
            ))
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Yayınlanan branş kaydı bulunmuyor.</p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
