import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";

import { ContactForm } from "@/components/site/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { getSystemPageBySlug } from "@/lib/site-data";

export const metadata = {
  title: "İletişim",
};

export default async function ContactPage() {
  const { page, layout } = await getSystemPageBySlug("iletisim");

  if (!page) {
    notFound();
  }

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="İletişim Hattı"
          title="İletişim"
          description={
            <RichContent
              html={page.content}
              fallback="İletişim sayfası içeriği panelden düzenlenebilir."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                İletişim Kanalları
              </p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                Form gönderimleri veritabanına kaydolur; SMTP aktifse yönetim ekibine anlık
                bilgilendirme de iletilir.
              </p>
            </div>
          }
          metrics={[
            { icon: Mail, label: "E-posta", value: layout.settings.contactEmail || "-", hint: "Kulüp iletişim adresi" },
            { icon: Phone, label: "Telefon", value: layout.settings.phone || "-", hint: "Hızlı ulaşım numarası" },
            { icon: MapPin, label: "Adres", value: layout.settings.address || "-", hint: "Kulüp konum bilgisi" },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <article className="panel-card">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Doğrudan Hat
            </p>
            <h2 className="mt-2 text-xl font-semibold sm:text-2xl">Bize Ulaşın</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              Sorularınız, iş birliği talepleriniz veya branş başvurularınız için formu
              doldurabilirsiniz.
            </p>
            <div className="mt-5 rounded-[1.35rem] border border-dashed border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_78%,transparent)] p-5 text-sm leading-7 text-[var(--muted)]">
              Mesajlarınız hem veritabanına kaydedilir hem de SMTP ayarları aktifse yönetim
              ekibine e-posta bildirimi olarak gönderilir.
            </div>
          </article>

          <article className="panel-card">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
              Mesaj Formu
            </p>
            <h2 className="mb-4 mt-2 text-xl font-semibold sm:text-2xl">Form</h2>
            <ContactForm />
          </article>
        </div>

        <article className="panel-card overflow-hidden">
          <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
            Konum
          </p>
          <h2 className="mb-4 mt-2 text-xl font-semibold sm:text-2xl">Kulüp Haritası</h2>
          <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
            <iframe
              title="LMZSK Spor Kulübü Konumu"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(layout.settings.address || "İstanbul")}&output=embed`}
              className="h-72 w-full border-0 sm:h-80"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
