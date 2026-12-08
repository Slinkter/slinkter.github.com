import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "@portfolio/ui";

/** Página 404 para rutas inexistentes dentro de SocialGallery. */
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <EmptyState
        title="Página no encontrada (404)"
        description="La ruta que intentaste abrir no existe dentro de SocialGallery. Puedes volver al directorio principal o explorar la galería."
        icon={<Compass className="size-6" />}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              Ir al directorio
            </Link>
            <Link
              to="/gallery"
              className="inline-flex min-h-10 items-center rounded-control border border-separator bg-surface-section px-4 py-2 text-sm font-medium text-content-main hover:bg-separator focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              Ver galería
            </Link>
          </div>
        }
      />
    </div>
  );
}
