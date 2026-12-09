import { ArrowUpRight } from "lucide-react";
import { Badge } from "@portfolio/ui";
import type { ProjectDemo } from "../model/types";

/** Nombre corto (antes del guion largo) para el nombre accesible. */
const shortName = (name: string): string => name.split(" — ")[0] ?? name;

/** Props de `ProjectCard`. */
export interface ProjectCardProps {
  demo: ProjectDemo;
}

/** Tarjeta de demo publicada en /projects/<slug>/. */
export function ProjectCard({ demo }: ProjectCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-separator bg-surface-elevated shadow-xl shadow-slate-200/50 dark:shadow-none">
      <div className="relative h-56 w-full overflow-hidden">
        <img
          src={demo.image}
          alt={demo.name}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6 md:p-8">
        <h3 className="text-xl font-extrabold tracking-tight text-content-main">{demo.name}</h3>
        <div className="flex flex-wrap gap-2">
          {demo.tags.map((tag) => (
            <Badge key={tag} className="bg-surface-base text-content-muted">
              {tag}
            </Badge>
          ))}
        </div>
        <a
          href={demo.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ver demo de ${demo.name} (se abre en una pestaña nueva)`}
          className="mt-auto inline-flex w-fit items-center gap-2 rounded-full px-1 text-sm font-black text-brand-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <span>Ver demo de {shortName(demo.name)}</span>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
