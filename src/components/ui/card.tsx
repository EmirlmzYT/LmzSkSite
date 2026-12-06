import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[linear-gradient(170deg,color-mix(in_srgb,var(--surface)_96%,white_4%),color-mix(in_srgb,var(--surface-soft)_42%,transparent))] shadow-[0_28px_78px_-42px_color-mix(in_srgb,var(--secondary)_48%,transparent)] backdrop-blur-xl before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,white_72%,var(--primary)_28%),transparent)] before:content-['']",
        className,
      )}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 sm:p-6", className)} {...props} />;
}
