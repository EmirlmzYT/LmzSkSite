import { notFound } from "next/navigation";
import { ClipboardCheck, ShieldCheck, Users } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { TrialApplicationForm } from "@/components/site/trial-application-form";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedBranches, getSystemPageBySlug } from "@/lib/site-data";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Ön Kayıt",
    description:
      "Deneme dersi ve kulüp ön kayıt başvurunuzu hızlıca gönderin. Ekibimiz başvurunuzu inceleyip sizinle iletişime geçer.",
    path: "/on-kayit",
  });
}

export default async function PreRegistrationPage() {
  const [{ page }, branches] = await Promise.all([
    getSystemPageBySlug("on-kayit"),
    getPublishedBranches(),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Ön Kayıt Merkezi"
          title="Deneme dersi için ön kayıt"
          description={
            <RichContent
              html={page.content}
              fallback="Ön kayıt formunu doldurun, ekibimiz kısa sürede dönüş sağlasın."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Kayıt Akışı
              </p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                Form başvuruları yönetim paneline düşer ve durum bazlı takip edilir.
              </p>
            </div>
          }
          metrics={[
            { icon: ClipboardCheck, label: "Başvuru", value: "Dijital takip", hint: "Panel üzerinden yönetim" },
            { icon: Users, label: "Veli Süreci", value: "Şeffaf iletişim", hint: "Hızlı geri dönüş" },
            { icon: ShieldCheck, label: "Güven", value: "Resmî kulüp hattı", hint: "Doğrudan ekip teması" },
          ]}
        />

        <article className="panel-card">
          <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
            Başvuru Formu
          </p>
          <h2 className="mb-4 mt-2 text-xl font-semibold sm:text-2xl">Bilgilerinizi paylaşın</h2>
          <TrialApplicationForm
            branches={branches.map((branch) => ({
              id: branch.id,
              name: branch.name,
              slug: branch.slug,
            }))}
          />
        </article>
      </div>
    </section>
  );
}
