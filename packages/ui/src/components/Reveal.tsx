import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { cn } from "@portfolio/shared";

/** Props de `Reveal`. */
export interface RevealProps {
  as?: ElementType;
  className?: string;
  /** Retraso en milisegundos para escalonar varios elementos. */
  delay?: number;
  children: ReactNode;
}

/**
 * Entrada suave al entrar en pantalla (sustituye a motion/whileInView, ADR-0012).
 * Con `prefers-reduced-motion` el contenido se muestra sin transición.
 * Sin IntersectionObserver (entornos de prueba) se muestra directamente.
 */
export function Reveal({ as: Tag = "div", className, delay = 0, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  // Sin IntersectionObserver no hay nada que observar: se muestra desde el inicio.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-visible={visible}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out",
        "motion-safe:data-[visible=false]:translate-y-6 motion-safe:data-[visible=false]:opacity-0",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
