import { ExternalLink, Info } from "lucide-react";
import { Badge } from "@portfolio/ui";
import type { ProjectWork } from "../model/types";

/** Props de `WorkCard`. */
export interface WorkCardProps {
  work: ProjectWork;
  /** Si se indica, la tarjeta abre la ficha técnica en lugar de un enlace externo. */
  onSelect?: (work: ProjectWork) => void;
}

const ICON_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-separator bg-surface-elevated text-content-muted transition-colors hover:bg-brand-primary hover:text-brand-on focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary";

/** Tarjeta de experiencia o aplicación. Nombres accesibles únicos por tarjeta. */
export function WorkCard({ work, onSelect }: WorkCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-separator bg-surface-elevated shadow-xl shadow-slate-200/50 dark:shadow-none">
      <div className="relative h-48 w-full overflow-hidden">
        <img
          src={work.image}
          alt={work.name}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6 md:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="mb-1 block text-sm font-bold uppercase tracking-wider text-brand-primary">
              {work.role}
            </span>
            <h3 className="text-xl font-bold leading-tight text-content-main md:text-2xl">{work.name}</h3>
          </div>
          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(work)}
              aria-label={`Ver ficha técnica de ${work.name}`}
              title="Ver ficha técnica"
              className={ICON_BUTTON}
            >
              <Info className="size-4" aria-hidden="true" />
            </button>
          ) : (
            work.link && (
              <a
                href={work.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver proyecto ${work.name} (se abre en una pestaña nueva)`}
                className={ICON_BUTTON}
              >
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )
          )}
        </div>
        <p className="leading-relaxed text-content-muted">{work.description}</p>
        <div className="mt-auto flex flex-wrap gap-2">
          {work.tags.map((tag) => (
            <Badge key={tag} className="bg-surface-base text-content-muted">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </article>
  );
}
