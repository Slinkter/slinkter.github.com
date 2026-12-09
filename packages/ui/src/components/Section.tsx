import type { ReactNode } from "react";
import { cn } from "@portfolio/shared";

/** Props de `Section`. */
export interface SectionProps {
  /** id del ancla (p. ej. "skills"). */
  id?: string;
  /** Título visible; también es el encabezado h2 de la sección. */
  title: string;
  className?: string;
  children: ReactNode;
}

/**
 * Sección de página con encabezado centrado y subrayado de marca (sistema de la portada).
 * El contenido va dentro de un contenedor ancho; las cuadrículas se componen fuera.
 */
export function Section({ id, title, className, children }: SectionProps) {
  return (
    <section id={id} className={cn("w-full py-20 scroll-mt-20", className)}>
      <h2
        className={cn(
          "relative mb-16 inline-block w-full text-center text-3xl font-bold text-content-main",
          "after:mx-auto after:mt-4 after:block after:h-1 after:w-20 after:rounded-full after:bg-brand-primary after:content-['']",
        )}
      >
        {title}
      </h2>
      <div className="container mx-auto px-4">{children}</div>
    </section>
  );
}
