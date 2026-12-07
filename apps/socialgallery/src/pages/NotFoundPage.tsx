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
              className="inline-flex min-h-10 items-center rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Ir al directorio
            </Link>
            <Link
              to="/gallery"
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-secondary px-4 py-2 text-sm font-medium text-on-secondary hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Ver galería
            </Link>
          </div>
        }
      />
    </div>
  );
}
