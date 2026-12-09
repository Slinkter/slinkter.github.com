import type { HTMLAttributes } from "react";
import { cn } from "@portfolio/shared";

/** Intención visual de la insignia. */
export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

/** Props de `Badge`. */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-elevated text-content-main border-separator",
  accent: "bg-brand-primary text-brand-on border-transparent",
  success: "bg-success text-on-success border-transparent",
  warning: "bg-warning text-on-warning border-transparent",
  danger: "bg-danger text-on-danger border-transparent",
};

/** Etiqueta corta para estados o categorías. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
