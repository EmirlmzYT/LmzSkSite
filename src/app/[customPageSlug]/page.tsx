import { notFound } from "next/navigation";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getCustomPageBySlug } from "@/lib/site-data";

type CustomPageProps = {
  params: Promise<{ customPageSlug: string }>;
};

const reservedSlugs = new Set([
  "hakkimizda",
  "anasayfa",
  "branslar",
  "duyurular",
  "galeri",
  "iletisim",
  "on-kayit",
  "etkinlikler",
  "basarilar",
  "sss",
  "veli-bilgilendirme",
  "program",
  "antrenorler",
  "yonetim",
  "api",
]);

export default async function CustomPage({ params }: CustomPageProps) {
  const { customPageSlug } = await params;

  if (reservedSlugs.has(customPageSlug)) {
    notFound();
  }

  const page = await getCustomPageBySlug(customPageSlug);
  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Özel Sayfa"
          title={page.title}
          description={
            page.summary ? (
              <p>{page.summary}</p>
            ) : (
              <p>Bu özel sayfanın özet alanı panelden düzenlenebilir.</p>
            )
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Esnek Yapı
              </p>
              <p className="break-words text-sm leading-7 text-[var(--muted)]">
                Kulübün gelecekte ihtiyaç duyacağı tüm özel sayfalar aynı premium dil içinde
                kolayca eklenebilir.
              </p>
            </div>
          }
        />

        <article className="panel-card">
          <RichContent
            html={page.content}
            fallback="İçerik panelden düzenlenebilir."
            className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
          />
        </article>
      </div>
    </section>
  );
}
