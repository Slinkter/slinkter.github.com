import { useEffect } from "react";
import { ErrorBoundary } from "@portfolio/ui";
import { HomePage } from "@/pages/home";

/** Raíz de la portada: enlace de salto, límite de errores y página única. */
export function App() {
  useEffect(() => {
    document.title = "LJCR — Portafolio";
  }, []);

  return (
    <div className="min-h-dvh font-sans text-content-main selection:bg-brand-primary selection:text-brand-on">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand-primary focus:px-4 focus:py-2 focus:font-bold focus:text-brand-on focus:shadow-lg"
      >
        Saltar al contenido
      </a>
      <ErrorBoundary>
        <HomePage />
      </ErrorBoundary>
    </div>
  );
}
