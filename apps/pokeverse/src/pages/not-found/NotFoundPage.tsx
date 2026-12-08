import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "@portfolio/ui";

/** Página de respaldo 404 para rutas no reconocidas dentro de PokeVerse. */
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-8">
      <EmptyState
        icon={<Compass className="size-6" />}
        title="Dimensión no encontrada (404)"
        description="La ruta que intentaste abrir no existe dentro de PokeVerse. Regresa al explorador principal."
        action={
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-5 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
          >
            Volver a la Pokédex
          </Link>
        }
      />
    </div>
  );
}
