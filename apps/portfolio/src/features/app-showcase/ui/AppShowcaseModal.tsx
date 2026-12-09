import { useEffect, useRef } from "react";
import { CheckCircle2, Layers, Smartphone, X } from "lucide-react";
import { Badge } from "@portfolio/ui";
import type { ProjectWork } from "@/entities/project";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Props de `AppShowcaseModal`; `app` nulo lo cierra. */
export interface AppShowcaseModalProps {
  app: ProjectWork | null;
  onClose: () => void;
}

/**
 * Ficha técnica de una aplicación. Foco (WCAG 2.4.3): entra al abrir, queda
 * atrapado con Tab, Escape cierra y el foco vuelve al elemento que lo abrió.
 */
export function AppShowcaseModal({ app, onClose }: AppShowcaseModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  // onClose puede cambiar de identidad en cada render: se lee desde una ref.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!app) return undefined;
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusables = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [app]);

  if (!app) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-showcase-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-separator bg-surface-elevated text-content-main shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-52 w-full overflow-hidden sm:h-64">
          <img src={app.image} alt={app.name} className="size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label="Cerrar ficha técnica"
            className="absolute right-4 top-4 rounded-full bg-black/60 p-2.5 text-white transition-colors hover:bg-brand-primary hover:text-brand-on focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-glow">
              <Smartphone className="size-3.5" aria-hidden="true" />
              {app.role}
            </span>
            <h3 id="app-showcase-title" className="text-2xl font-bold leading-tight text-white sm:text-3xl">
              {app.name}
            </h3>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <p className="text-base leading-relaxed text-content-muted">{app.details?.summary ?? app.description}</p>

          {app.details && app.details.highlights.length > 0 && (
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-brand-primary">
                <Layers className="size-4" aria-hidden="true" />
                Módulos y funcionalidades implementadas
              </h4>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {app.details.highlights.map((item) => (
                  <li key={item.title} className="rounded-2xl border border-separator bg-surface-base p-4">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-1 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <div>
                        <h5 className="mb-1 text-sm font-semibold text-content-main">{item.title}</h5>
                        <p className="text-xs leading-relaxed text-content-muted">{item.detail}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-separator pt-4">
            <div className="flex flex-wrap gap-2">
              {app.tags.map((tag) => (
                <Badge key={tag} className="bg-surface-base text-content-muted">
                  {tag}
                </Badge>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-brand-on transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated"
            >
              Cerrar ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
