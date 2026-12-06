import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

type HeroMetric = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
};

type PageHeroProps = {
  badge: string;
  title: string;
  description?: ReactNode;
  sideContent?: ReactNode;
  metrics?: HeroMetric[];
  className?: string;
};

export function PageHero({
  badge,
  title,
  description,
  sideContent,
  metrics = [],
  className,
}: PageHeroProps) {
  return (
    <section className={cn("panel-card hero-gradient isolate overflow-hidden", className)}>
      <div className="ambient-orb ambient-orb-primary -left-12 top-16 h-32 w-32" />
      <div className="ambient-orb ambient-orb-secondary bottom-0 right-0 h-44 w-44" />
      <div className="relative z-10 grid gap-8 lg:grid-cols-[1.45fr_0.95fr] lg:items-end">
        <div className="space-y-5">
          <Badge className="mb-1">{badge}</Badge>
          <div className="space-y-4">
            <h1 className="headline-title font-bold">{title}</h1>
            {description ? <div className="headline-subtitle">{description}</div> : null}
          </div>
          {metrics.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map(({ label, value, hint, icon: Icon }) => (
                <article
                  key={label}
                  className="glass-strip rounded-[1.35rem] px-4 py-4"
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-strong)_86%)] text-[var(--secondary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-base font-semibold sm:text-lg">{value}</p>
                  {hint ? <p className="mt-1 text-sm text-[var(--muted)]">{hint}</p> : null}
                </article>
              ))}
            </div>
          ) : null}
        </div>

        {sideContent ? (
          <div className="glass-strip rounded-[1.7rem] p-5 sm:p-6">{sideContent}</div>
        ) : null}
      </div>
    </section>
  );
}
