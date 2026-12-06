"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { cn } from "@/lib/cn";

type ShellSettings = {
  clubName: string;
  showClubName: boolean;
  logoUrl: string | null;
  darkLogoUrl: string | null;
  address: string | null;
  phone: string | null;
  whatsappPhone: string | null;
  contactEmail: string | null;
};

type ShellMenuItem = {
  id: string;
  label: string;
  href: string;
  isVisible: boolean;
};

type RootShellProps = {
  children: ReactNode;
  settings: ShellSettings;
  menuItems: ShellMenuItem[];
};

const OLD_TURKIC_SAYINGS = [
  "𐰀𐰠𐰀𐰲𐰀𐰏𐰃 𐰃𐰣𐰇𐰽𐰀 𐰅𐰑𐰣 𐰏𐰀𐰣𐰲𐰠𐰃𐰚𐱅𐰼",
  "𐰿𐰽𐰣𐰀𐰽 𐰚𐰆𐰲𐰀𐰽 𐰖𐰀𐰽 𐰼𐰀𐰚𐰀 𐰀𐰽𐰶𐰀𐰽",
  "𐰂𐰺𐰚 𐰲𐰆𐰽𐰃𐰣𐰃 𐰴𐰆𐰺𐰴𐰆𐰽𐰼 𐰅𐰽𐰽𐰃𐰽 𐰴𐰆𐰴𐰠𐰽𐰽𐰼",
  "𐰂𐰺𐰚 𐰏𐰀𐰣𐰲𐰠𐰃𐰚𐰽 𐱅𐰂𐰺𐰚𐰃𐰽 𐰖𐰀𐰽𐰚𐰃𐰽 𐰽𐰆𐰽𐰀𐰽𐰴𐰀𐰽𐰼",
  "𐰀𐰣𐰲𐰠𐰃𐰚𐰽 𐰴𐰃𐰾𐰆𐰴𐰀𐰽 𐰽𐰆𐰚𐰽𐰲𐰃𐰽",
  "𐰀𐰖𐰀𐰴𐰴𐰀 𐰴𐰀𐰽𐰴𐰀𐰽𐰠𐰃𐰽 𐰀𐰽𐰽 𐰖𐰀𐰴𐰀𐰽𐰆𐰽 𐰖𐰃𐰽𐰲𐰃𐰽",
  "𐰖𐰆𐰽𐰠𐰃𐰽 𐰁𐰃𐰽𐰴𐰀𐰽𐰢𐰃𐰽 𐰽𐰀𐰽 𐰀𐰽𐰽𐰚𐰃𐰽𐰼 𐰀𐰽𐰲𐰀𐰴𐰀𐰽 𐰄𐰀𐰽𐰴𐰆𐰽𐰽𐰼",
  "𐰀𐰼𐰃𐰽𐰢𐰃𐰽 𐰢𐰃𐰠𐰃𐰣𐰃𐰽 𐰢𐰃𐰠𐰃𐰣𐰃𐰽 𐰖𐰀𐰽𐰚𐰃𐰽 𐰴𐰀𐰽𐰴𐰆𐰽𐰽𐰼",
  "𐰃𐰠𐰃𐰣𐰃𐰽𐰣 𐰴𐰆𐰽𐰇𐰃𐰽𐰼 𐰄𐰀𐰽𐰣𐰆𐰽𐰢𐰃𐰽 𐰴𐰆𐰺𐰆𐰽𐰽𐰼",
  "𐰃𐰽𐰲𐰃𐰚𐰽𐰴𐰃𐰽, 𐰢𐰃𐰠𐰃𐰣𐰃𐰽𐰣 𐰄𐰑𐰆𐰽𐰄𐰀𐰽𐰽𐰼",
  "𐰂𐰺𐰚 𐰃𐰣𐰇𐰽𐰀, 𐰏𐰀𐰲𐰀𐰏𐰃 𐰖𐰀𐰽𐰴𐰆𐰽𐰽𐰼",
  "𐰖𐰀𐰽𐰴𐰆𐰽𐰽𐰼 𐰀𐰽𐰽𐰴𐰀𐰽 𐰀𐰽𐰽𐰚𐰃𐰽𐰴𐰆𐰽𐰴𐰆𐰺𐰆𐰽𐰽 𐰽𐰀𐰽𐰽𐰚𐰃𐰽𐰼",
  "𐰽𐰽𐰖𐰃𐰽 𐰽𐰆𐰽𐰿𐰆𐰽𐰽𐰽𐰴𐰃𐰽, 𐰉𐰆𐰽𐰴𐰆𐰽𐰽𐰼 𐰴𐰆𐰽𐰴𐰆𐰽𐰽𐰼",
] as const;

export function RootShell({ children, settings, menuItems }: RootShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/yonetim");

  useEffect(() => {
    const root = document.documentElement;

    const applyZoomNormalization = () => {
      const widthRatio = window.outerWidth > 0 ? window.outerWidth / window.innerWidth : 1;
      const heightRatio = window.outerHeight > 0 ? window.outerHeight / window.innerHeight : 1;
      const viewportScale = window.visualViewport?.scale ?? 1;
      const inferredScale = Math.min(widthRatio, heightRatio, viewportScale || 1);
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

      if (isDesktop && inferredScale < 0.85) {
        root.dataset.zoomFix = "on";
        root.style.setProperty("--zoom-fix-factor", (1 / inferredScale).toFixed(3));
        return;
      }

      delete root.dataset.zoomFix;
      root.style.removeProperty("--zoom-fix-factor");
    };

    applyZoomNormalization();
    window.addEventListener("resize", applyZoomNormalization);

    return () => {
      window.removeEventListener("resize", applyZoomNormalization);
      delete root.dataset.zoomFix;
      root.style.removeProperty("--zoom-fix-factor");
    };
  }, []);

  if (isAdminRoute) {
    return <main className="admin-main flex-1">{children}</main>;
  }

  const whatsappHref = createWhatsAppHref(settings.whatsappPhone);

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <OldTurkicSiteBackdrop isHome={pathname === "/"} />
      <SiteHeader settings={settings} menuItems={menuItems} />
      <main className={cn("relative z-10 flex-1")}>{children}</main>
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="glass-strip inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[var(--foreground)] shadow-[0_18px_36px_-24px_color-mix(in_srgb,var(--secondary)_46%,transparent)]"
            aria-label="WhatsApp ile iletişime geç"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        ) : null}
        <div className="glass-strip rounded-full p-1 shadow-[0_18px_36px_-24px_color-mix(in_srgb,var(--secondary)_46%,transparent)]">
          <ThemeToggle />
        </div>
      </div>
      <div className="relative z-10">
        <SiteFooter settings={settings} menuItems={menuItems} />
      </div>
    </div>
  );
}

function createWhatsAppHref(phone: string | null) {
  if (!phone) return null;
  const normalized = phone.replace(/[^\d]/g, "");
  if (!normalized) return null;
  return `https://wa.me/${normalized}`;
}

function OldTurkicSiteBackdrop({ isHome }: { isHome: boolean }) {
  const lines = isHome ? OLD_TURKIC_SAYINGS : OLD_TURKIC_SAYINGS.slice(3, 10);
  const lineCount = lines.length;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          isHome
            ? "bg-[radial-gradient(116%_60%_at_10%_14%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_64%),radial-gradient(98%_58%_at_88%_10%,color-mix(in_srgb,var(--secondary)_10%,transparent),transparent_68%),linear-gradient(180deg,color-mix(in_srgb,var(--background)_96%,transparent),color-mix(in_srgb,var(--background)_84%,var(--surface-soft)_16%))]"
            : "bg-[radial-gradient(90%_44%_at_12%_8%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent_65%),linear-gradient(180deg,color-mix(in_srgb,var(--background)_94%,transparent),color-mix(in_srgb,var(--background)_88%,var(--surface-soft)_12%))]",
        )}
      />
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          isHome
            ? "bg-[radial-gradient(circle_at_18%_34%,color-mix(in_srgb,var(--primary)_11%,transparent),transparent_28%),radial-gradient(circle_at_84%_72%,color-mix(in_srgb,var(--primary)_8%,transparent),transparent_26%)] opacity-80"
            : "bg-[radial-gradient(circle_at_18%_30%,color-mix(in_srgb,var(--primary)_7%,transparent),transparent_30%)] opacity-55",
        )}
      />
      <div
        className={cn(
          "absolute inset-0",
          isHome
            ? "bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--background)_74%,transparent)_30%,color-mix(in_srgb,var(--background)_80%,transparent)_70%,transparent)]"
            : "bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--background)_82%,transparent)_30%,color-mix(in_srgb,var(--background)_86%,transparent)_70%,transparent)]",
        )}
      />
      <div
        className={cn(
          "absolute inset-0 px-4 py-6 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] sm:px-8 sm:py-10",
          isHome ? "opacity-100" : "opacity-88",
        )}
      >
        {lines.map((text, index) => {
          const progress = lineCount <= 1 ? 0.5 : index / (lineCount - 1);
          const yJitter = index % 3 === 0 ? -1.1 : index % 3 === 1 ? 0.75 : 0;
          const top = 6 + progress * 84 + yJitter;
          const rotate = isHome ? (index % 2 === 0 ? -5.2 - (index % 3) * 0.45 : 4.1 + (index % 4) * 0.5) : index % 2 === 0 ? -2.4 : 2.4;
          const shift = isHome ? (index % 2 === 0 ? -13 + (index % 4) : 8 - (index % 3)) : index % 2 === 0 ? -8 : 5;
          const opacity = isHome ? (index < 4 ? 0.36 : 0.26) : 0.18;
          const sizeClass = isHome
            ? index < 4
              ? "text-[0.92rem] sm:text-[1.2rem] lg:text-[1.45rem]"
              : "text-[0.82rem] sm:text-[1rem] lg:text-[1.24rem]"
            : "text-[0.76rem] sm:text-[0.9rem] lg:text-[1.08rem]";

          return (
            <div
              key={`runic-${index}`}
              className={cn(
                "home-runic-line absolute max-w-max whitespace-nowrap leading-[1.72]",
                sizeClass,
                index % 2 === 0 ? "left-0" : "right-0 text-right",
              )}
              style={{
                top: `${top}%`,
                opacity,
                transform: `translateX(${shift}%) rotate(${rotate}deg)`,
              }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </div>
  );
}
