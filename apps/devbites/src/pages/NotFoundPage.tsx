import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "@portfolio/ui";

/** Vista de respaldo para rutas inexistentes dentro de DevBites. */
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <EmptyState
        icon={<Compass className="size-6" />}
        title="Página no encontrada"
        description="La ruta que buscas no existe en DevBites. Puedes volver al inicio para explorar perfiles de GitHub y postres."
        action={
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on transition-colors hover:bg-brand-primary/90"
          >
            Volver al inicio
          </Link>
        }
      />
    </div>
  );
}
