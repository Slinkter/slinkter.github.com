import type { HTMLAttributes } from "react";
import { cn } from "@portfolio/shared";

/** Contenedor con borde y fondo elevado. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-separator bg-surface-elevated text-content-main shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

/** Cabecera de `Card`. */
export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 border-b border-separator px-5 py-4", className)}
      {...props}
    />
  );
}

/** Cuerpo de `Card`. */
export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

/** Pie de `Card`. */
export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 border-t border-separator px-5 py-3.5", className)}
      {...props}
    />
  );
}
