import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--border)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--surface-strong)_82%,transparent),color-mix(in_srgb,var(--surface-soft)_88%,transparent))] px-3 py-1.5 text-[0.68rem] font-extrabold tracking-[0.18em] text-[var(--muted)] uppercase shadow-[0_12px_24px_-18px_color-mix(in_srgb,var(--secondary)_30%,transparent)]",
        className,
      )}
      {...props}
    />
  );
}
