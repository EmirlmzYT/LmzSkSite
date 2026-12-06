import { notFound } from "next/navigation";
import { Bell, CalendarDays, UserCheck } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getSystemPageBySlug } from "@/lib/site-data";

const infoBlocks = [
  {
    title: "İletişim Ritmi",
    copy: "Program güncellemeleri ve önemli duyurular veli iletişim hatları üzerinden paylaşılır.",
  },
  {
    title: "Devam Takibi",
    copy: "Antrenman düzeni ve devamlılık bilgileri dönemsel bilgilendirme akışıyla aktarılır.",
  },
  {
    title: "Etkinlik Bildirimleri",
    copy: "Müsabaka ve organizasyon duyuruları önceden paylaşılır, süreç şeffaf ilerletilir.",
  },
];

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Veli Bilgilendirme",
    description:
      "Veli iletişim süreçleri, bilgilendirme ritmi ve kulüp takip notları için rehber sayfa.",
    path: "/veli-bilgilendirme",
  });
}

export default async function ParentInfoPage() {
  const { page } = await getSystemPageBySlug("veli-bilgilendirme");

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Veli Rehberi"
          title="Veli Bilgilendirme"
          description={
            <RichContent
              html={page.content}
              fallback="Veliler için süreç ve iletişim notları bu alanda yayınlanır."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: UserCheck, label: "Odak", value: "Veli iletişimi", hint: "Düzenli bilgilendirme" },
            { icon: CalendarDays, label: "Süreç", value: "Planlı takip", hint: "Dönemsel akış" },
            { icon: Bell, label: "Bildirim", value: "Zamanında duyuru", hint: "Önceden bilgilendirme" },
          ]}
        />

        <div className="grid gap-4 md:grid-cols-3">
          {infoBlocks.map((item) => (
            <article key={item.title} className="panel-card">
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
