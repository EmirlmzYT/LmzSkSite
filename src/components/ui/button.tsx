import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full border font-semibold tracking-[0.01em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_94%,white_6%),color-mix(in_srgb,var(--primary-strong)_88%,black_8%))] text-[var(--primary-contrast)] shadow-[0_24px_42px_-24px_color-mix(in_srgb,var(--primary)_68%,transparent)] hover:-translate-y-0.5 hover:scale-[1.01] hover:brightness-105",
        ghost:
          "border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] text-[var(--foreground)] shadow-[0_10px_24px_-18px_color-mix(in_srgb,var(--secondary)_25%,transparent)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)]",
        accent:
          "border-transparent bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_94%,white_6%),var(--accent))] text-[var(--accent-contrast)] shadow-[0_18px_36px_-24px_color-mix(in_srgb,var(--accent)_75%,transparent)] hover:-translate-y-0.5 hover:brightness-110",
        danger:
          "border-red-300 bg-red-50 text-red-700 hover:-translate-y-0.5 hover:bg-red-100",
      },
      size: {
        sm: "px-3.5 py-2 text-sm",
        md: "px-4.5 py-2.5 text-sm",
        lg: "px-6 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
