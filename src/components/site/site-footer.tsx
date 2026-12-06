import Link from "next/link";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";

import { NewsletterForm } from "@/components/site/newsletter-form";

type SiteFooterProps = {
  settings: {
    clubName: string;
    showClubName: boolean;
    address: string | null;
    phone: string | null;
    contactEmail: string | null;
  };
  menuItems: Array<{
    id: string;
    label: string;
    href: string;
    isVisible: boolean;
  }>;
};

export function SiteFooter({ settings, menuItems }: SiteFooterProps) {
  const quickLinks = menuItems.filter((item) => item.isVisible).slice(0, 6);
  const supportLinks = [
    { href: "/program", label: "Program" },
    { href: "/antrenorler", label: "Antrenörler" },
    { href: "/sss", label: "S.S.S." },
    { href: "/veli-bilgilendirme", label: "Veli Bilgilendirme" },
  ];

  return (
    <footer className="relative mt-20 border-t border-[var(--border)]">
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--primary)_70%,white_30%),transparent)]" />
      <div className="page-shell pb-8 pt-10 sm:pt-14">
        <div className="panel-card overflow-hidden">
          <div className="ambient-orb ambient-orb-primary -right-12 top-0 h-40 w-40" />
          <div className="ambient-orb ambient-orb-secondary -left-8 bottom-0 h-32 w-32" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.9fr]">
            <div className="space-y-4">
              <div className="space-y-3">
                <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.24em] text-[var(--muted)]">
                  LMZSK Spor Kulübü
                </p>
                {settings.showClubName ? (
                  <h2 className="text-2xl font-bold sm:text-4xl">{settings.clubName}</h2>
                ) : (
                  <h2 className="text-2xl font-bold sm:text-4xl">Kulüp deneyimini dijitalde güçlendiriyoruz.</h2>
                )}
              </div>

              <p className="max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                Resmî web yapımız; branş tanıtımı, duyurular, galeri ve iletişim akışını tek bir
                modern çatı altında toplar. İçerikler yönetim panelinden anlık olarak
                güncellenebilir.
              </p>

              <Link
                href="/iletisim"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)] transition hover:gap-3"
              >
                Kulüp ile iletişime geç
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                Hızlı Erişim
              </p>

              <div className="grid gap-2">
                {quickLinks.length ? (
                  quickLinks.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="glass-strip flex items-center justify-between rounded-[1.15rem] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" />
                    </Link>
                  ))
                ) : (
                  <div className="glass-strip rounded-[1.15rem] px-4 py-3 text-sm text-[var(--muted)]">
                    Menü içerikleri panelden yönetilebilir.
                  </div>
                )}
                {supportLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="glass-strip flex items-center justify-between rounded-[1.15rem] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                İletişim
              </p>

              <div className="grid gap-3">
                <FooterInfo icon={Phone} label="Telefon" value={settings.phone || "Telefon bilgisi eklenmedi."} />
                <FooterInfo icon={Mail} label="E-posta" value={settings.contactEmail || "E-posta bilgisi eklenmedi."} />
                <FooterInfo icon={MapPin} label="Adres" value={settings.address || "Adres bilgisi panelden düzenlenebilir."} />
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  E-Bülten
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  Kulüp duyuruları, turnuva takvimi ve haberlerden haberdar olun.
                </p>
              </div>
              <NewsletterForm />
            </div>
          </div>

          <div className="metal-divider mt-8" />
          <div className="relative z-10 mt-5 flex flex-col gap-3 text-xs font-medium text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
            <p>{new Date().getFullYear()} LMZSK Spor Kulübü. Tüm hakları saklıdır.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/kvkk" className="hover:text-[var(--foreground)]">
                KVKK Aydınlatma Metni
              </Link>
              <Link href="/gizlilik-politikasi" className="hover:text-[var(--foreground)]">
                Gizlilik Politikası
              </Link>
              <Link href="/cerez-politikasi" className="hover:text-[var(--foreground)]">
                Çerez Bilgilendirmesi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterInfo({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
}) {
  return (
    <article className="glass-strip rounded-[1.25rem] px-4 py-3">
      <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold leading-6">{value}</p>
    </article>
  );
}
