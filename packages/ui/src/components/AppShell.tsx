import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ThemeToggleButton } from "./ThemeToggleButton";

/** Enlace para saltar al contenido con teclado; visible al recibir foco. */
export function SkipLink({ targetId = "main-content" }: { targetId?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-on"
    >
      Saltar al contenido principal
    </a>
  );
}

/** Props de `AppShell`. */
export interface AppShellProps {
  brand: ReactNode;
  navigation?: ReactNode;
  weatherSlot?: ReactNode;
  actions?: ReactNode;
  footerText?: string;
  children: ReactNode;
}

/** Estructura común de las demos: cabecera, contenido y pie. */
export function AppShell({
  brand,
  navigation,
  weatherSlot,
  actions,
  footerText = "Portafolio Frontend — Luis J. Cueva R.",
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-base text-content-main">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-separator bg-surface-elevated/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <a
              href="/"
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-control px-2 py-1.5 text-xs font-medium text-content-muted transition-colors hover:bg-surface-elevated hover:text-content-main"
              aria-label="Volver al portafolio principal"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Portafolio</span>
            </a>
            <span className="h-5 w-px shrink-0 bg-separator" aria-hidden="true" />
            <div className="flex min-w-0 items-center gap-2 font-semibold">{brand}</div>
          </div>

          {navigation && (
            <nav
              aria-label="Navegación principal"
              className="order-3 flex w-full items-center gap-1 overflow-x-auto md:order-none md:w-auto"
            >
              {navigation}
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <ThemeToggleButton />
          </div>
        </div>
        {weatherSlot && (
          <div className="border-t border-separator bg-surface-elevated/60">
            <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6">{weatherSlot}</div>
          </div>
        )}
      </header>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-separator bg-surface-elevated py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-content-muted sm:px-6">
          <span>{footerText}</span>
          <a href="/" className="font-medium text-brand-primary hover:underline">
            Ver todos los proyectos
          </a>
        </div>
      </footer>
    </div>
  );
}
