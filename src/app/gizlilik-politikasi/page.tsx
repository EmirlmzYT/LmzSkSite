import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "LMZSK Spor Kulübü gizlilik politikası ve veri güvenliği ilkeleri.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="page-shell py-12 sm:py-16">
      <article className="panel-card prose max-w-4xl space-y-4 text-sm leading-7 text-[var(--foreground)] sm:text-base">
        <h1 className="font-display text-3xl font-bold tracking-wide sm:text-5xl">
          Gizlilik Politikası
        </h1>
        <p className="text-[var(--muted)]">
          LMZSK Spor Kulübü resmî web sitesini ziyaret eden kullanıcıların gizliliğini korumayı
          taahhüt eder.
        </p>
        <h2 className="text-lg font-semibold">Veri Toplama ve Kullanım</h2>
        <p className="text-[var(--muted)]">
          Web sitemiz üzerinden iletilen form verileri yalnızca ilgili talep veya kayıt sürecinin
          sonuçlandırılması için kullanılır ve üçüncü taraflarla ticari amaçla paylaşılmaz.
        </p>
        <h2 className="text-lg font-semibold">Güvenlik</h2>
        <p className="text-[var(--muted)]">
          Yönetim ve veli oturumları HTTP-only çerezler ile korunur; yetkisiz erişime karşı teknik
          ve idari önlemler uygulanır.
        </p>
      </article>
    </section>
  );
}
