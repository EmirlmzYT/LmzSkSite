import { notFound } from "next/navigation";
import { ShieldCheck, Sparkles, Users } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getSystemPageBySlug } from "@/lib/site-data";

export const metadata = {
  title: "Hakkımızda",
};

export default async function AboutPage() {
  const { page, layout } = await getSystemPageBySlug("hakkimizda");

  if (!page) {
    notFound();
  }

  const pillars = [
    {
      title: "Disiplin",
      description: "Antrenman düzeni, etik ve istikrar odaklı kulüp kültürü.",
      icon: ShieldCheck,
    },
    {
      title: "Topluluk",
      description: "Sporcular, aileler ve yönetim için birlikte gelişen ortam.",
      icon: Users,
    },
    {
      title: "Vizyon",
      description: "Geleneksel altyapıyı modern kulüp yönetimi ile birleştirme.",
      icon: Sparkles,
    },
  ];

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Kulüp Kimliği"
          title={page.title}
          description={
            <p>
              {layout.settings.clubName} için temel hedef; sporu karakter, aidiyet ve sürekli
              gelişimle buluşturan rafine bir kulüp deneyimi kurmaktır.
            </p>
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Kulüp Notu
              </p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                İçerikler panelden istediğiniz zaman güncellenebilir; sayfa yapısı hem bugünkü tek
                branş hem de gelecekteki çoklu branş senaryosuna hazırdır.
              </p>
              <div className="metal-divider" />
              <p className="text-sm font-semibold">
                Geleneği modern kulüp yönetimi ve güçlü bir dijital görünümle birleştiriyoruz.
              </p>
            </div>
          }
          metrics={[
            { label: "Disiplin", value: "Sistemli gelişim", hint: "Antrenman ve kulüp kültürü", icon: ShieldCheck },
            { label: "Topluluk", value: "Birlikte büyüyen yapı", hint: "Sporcu, aile ve yönetim uyumu", icon: Users },
            { label: "Vizyon", value: "Geleceğe hazır", hint: "Çoklu branş ve dijital altyapı", icon: Sparkles },
          ]}
        />

        <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <article className="panel-card">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.2em] text-[var(--muted)]">
              Kulüp Hikayesi
            </p>
            <h2 className="mt-3 text-xl font-bold sm:text-3xl">Kulübümüz</h2>
            <RichContent
              html={page.content}
              fallback="Hakkımızda içeriği panelden düzenlenebilir."
              className="prose mt-5 max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          </article>

          <aside className="grid gap-4">
            {pillars.map(({ title, description, icon: Icon }) => (
              <article key={title} className="panel-card">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[1.15rem] bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Temel Değer
                </p>
                <h3 className="mt-2 text-lg font-semibold sm:text-xl">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{description}</p>
              </article>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}
