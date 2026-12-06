import { notFound } from "next/navigation";
import { HelpCircle, Info, Wallet } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getSystemPageBySlug } from "@/lib/site-data";

const faqItems = [
  {
    question: "Deneme dersine nasıl katılabilirim?",
    answer: "Ön kayıt formunu doldurduktan sonra ekip size dönüş yapar ve uygun seans planlanır.",
  },
  {
    question: "Ekipmanları kulüp mü sağlıyor?",
    answer: "Başlangıç seviyesinde temel ekipman yönlendirmesi kulüp tarafından yapılır.",
  },
  {
    question: "Antrenman gün ve saatleri nereden takip edilir?",
    answer: "Program sayfasından branş bazlı güncel antrenman saatlerini görebilirsiniz.",
  },
  {
    question: "Ödeme ve süreç bilgisi nasıl paylaşılıyor?",
    answer: "Detaylar ön görüşme sırasında netleştirilir ve veli bilgilendirme akışında paylaşılır.",
  },
];

export async function generateMetadata() {
  return buildPageMetadata({
    title: "S.S.S.",
    description:
      "Ön kayıt, antrenman süreci, ekipman ve iletişimle ilgili sık sorulan soruların tamamı.",
    path: "/sss",
  });
}

export default async function FaqPage() {
  const { page } = await getSystemPageBySlug("sss");

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Sıkça Sorulan Sorular"
          title="S.S.S."
          description={
            <RichContent
              html={page.content}
              fallback="Kulüple ilgili en çok sorulan soruların kısa yanıtları."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: HelpCircle, label: "Soru", value: String(faqItems.length), hint: "Sürekli güncellenebilir" },
            { icon: Info, label: "Süreç", value: "Net bilgilendirme", hint: "Kayıt öncesi şeffaflık" },
            { icon: Wallet, label: "Planlama", value: "Adım adım", hint: "Veli iletişim akışı" },
          ]}
        />

        <div className="grid gap-3">
          {faqItems.map((item, index) => (
            <article key={item.question} className="panel-card">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Soru {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-lg font-semibold sm:text-xl">{item.question}</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
