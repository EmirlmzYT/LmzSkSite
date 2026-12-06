import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Layers3, Target } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getPublishedBranches, getSystemPageBySlug } from "@/lib/site-data";

export const metadata = {
  title: "Branşlar",
};

export default async function BranchesPage() {
  const [{ page }, branches] = await Promise.all([
    getSystemPageBySlug("branslar"),
    getPublishedBranches(),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Branş Merkezi"
          title="Branşlar"
          description={
            <RichContent
              html={page.content}
              fallback="Branş açıklama metni panelden eklenebilir."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Vitrin Notu
              </p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                Her branş kendi detay sayfası, antrenör blokları, program listesi ve galerisiyle
                bağımsız ama tutarlı bir sunum alır.
              </p>
            </div>
          }
          metrics={[
            { icon: Layers3, label: "Yayınlanan Branş", value: `${branches.length}`, hint: "Aktif vitrine çıkan alanlar" },
            { icon: Target, label: "Yapı", value: "Dinamik detay sayfası", hint: "Admin panelden yönetilir" },
          ]}
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {branches.length ? (
            branches.map((branch, index) => (
              <Link
                key={branch.id}
                href={`/branslar/${branch.slug}`}
                className="group panel-card block min-h-52 sm:min-h-60 transition hover:-translate-y-1.5"
              >
                <div className="relative h-full overflow-hidden">
                  <div className="absolute -right-14 -top-14 h-36 w-36 rounded-full bg-[var(--primary)]/20 blur-2xl transition duration-300 group-hover:scale-110" />
                  <div className="relative z-10 flex h-full flex-col">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                      Branş {String(index + 1).padStart(2, "0")}
                    </p>
                    <h2 className="text-xl font-bold sm:text-2xl">{branch.name}</h2>
                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                      {branch.intro
                        ? "Detay sayfasında antrenör, program ve galeri alanlarını inceleyin."
                        : "Bu branşın içerikleri panelden doldurulabilir."}
                    </p>
                    <div className="mt-auto pt-8 text-sm font-semibold text-[var(--secondary)]">
                      Detayları Aç
                      <ArrowUpRight className="ml-1 inline h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <article className="panel-card md:col-span-2 xl:col-span-3">
              <p className="text-sm text-[var(--muted)]">
                Henüz yayınlanan branş bulunmuyor. Panelden yeni branş ekleyip yayına alabilirsiniz.
              </p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
