import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Çerez Bilgilendirmesi",
  description: "LMZSK Spor Kulübü web sitesi çerez kullanımı hakkında bilgilendirme.",
};

export default function CookiePolicyPage() {
  return (
    <section className="page-shell py-12 sm:py-16">
      <article className="panel-card prose max-w-4xl space-y-4 text-sm leading-7 text-[var(--foreground)] sm:text-base">
        <h1 className="font-display text-3xl font-bold tracking-wide sm:text-5xl">
          Çerez Bilgilendirmesi
        </h1>
        <p className="text-[var(--muted)]">
          Web sitemizde kullanıcı deneyimini iyileştirmek ve oturum güvenliğini sağlamak amacıyla
          zorunlu ve işlevsel çerezler kullanılmaktadır.
        </p>
        <h2 className="text-lg font-semibold">Kullanılan Çerez Türleri</h2>
        <ul className="list-disc space-y-2 pl-5 text-[var(--muted)]">
          <li>Oturum çerezleri: Veli ve yönetici girişlerinin güvenli şekilde sürdürülmesi için.</li>
          <li>Tercih çerezleri: Açık/koyu tema seçiminizin hatırlanması için.</li>
        </ul>
      </article>
    </section>
  );
}
