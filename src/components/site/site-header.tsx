"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Trophy, X } from "lucide-react";

import { useThemeMode } from "@/components/site/theme-provider";
import { cn } from "@/lib/cn";

type SiteHeaderProps = {
  settings: {
    clubName: string;
    showClubName: boolean;
    logoUrl: string | null;
    darkLogoUrl: string | null;
  };
  menuItems: Array<{
    id: string;
    label: string;
    href: string;
    isVisible: boolean;
  }>;
};

export function SiteHeader({ settings, menuItems }: SiteHeaderProps) {
  const { mode } = useThemeMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleItems = menuItems.filter((item) => item.isVisible);
  const activeLogoUrl = mode === "dark" && settings.darkLogoUrl ? settings.darkLogoUrl : settings.logoUrl;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="page-shell">
        <div className="site-nav-shell">
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-3">
            <LogoMark settings={settings} logoUrl={activeLogoUrl} />
            {settings.showClubName ? (
              <p className="min-w-0 max-w-[13rem] truncate text-sm font-extrabold sm:max-w-[16rem]">
                {settings.clubName}
              </p>
            ) : null}
          </Link>

          <nav className="site-nav-scroll hidden md:flex" aria-label="Ana menü">
            {visibleItems.map((item) => (
              <Link key={item.id} href={item.href} className={navClass}>
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-strong)] text-[var(--foreground)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Mobil menü"
            className="mt-2 grid gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] p-3 shadow-lg md:hidden"
          >
            {visibleItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-soft)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </header>
  );
}

const navClass =
  "rounded-full border border-transparent px-3.5 py-2 text-sm font-semibold text-[var(--foreground)] transition whitespace-nowrap hover:border-[var(--border)] hover:bg-[color-mix(in_srgb,var(--surface-soft)_72%,transparent)]";

function LogoMark({
  settings,
  logoUrl,
}: {
  settings: SiteHeaderProps["settings"];
  logoUrl: string | null;
}) {
  const hasCustomLogo = Boolean(logoUrl);

  return (
    <span
      className={cn(
        "relative grid place-items-center",
        hasCustomLogo
          ? "overflow-visible border-transparent bg-transparent shadow-none"
          : "overflow-hidden border border-white/45 bg-[linear-gradient(145deg,color-mix(in_srgb,var(--primary)_86%,white_14%),color-mix(in_srgb,var(--primary-strong)_88%,black_12%))] text-[var(--primary-contrast)] shadow-[0_18px_36px_-22px_color-mix(in_srgb,var(--primary)_62%,transparent)]",
        "h-12 w-12 rounded-[1rem] sm:h-14 sm:w-14 sm:rounded-[1.15rem]",
      )}
    >
      {hasCustomLogo ? null : (
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.38),transparent_40%)]" />
      )}
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={settings.clubName}
          width={56}
          height={56}
          unoptimized
          className="relative z-10 h-full w-full object-contain p-0.5 drop-shadow-[0_12px_22px_rgba(8,22,29,0.18)]"
        />
      ) : (
        <Trophy className="relative z-10 h-6 w-6 sm:h-7 sm:w-7" />
      )}
    </span>
  );
}
