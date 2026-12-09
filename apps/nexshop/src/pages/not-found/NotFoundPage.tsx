import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@portfolio/ui";

/** Página 404 con regreso al catálogo. */
export function NotFoundPage() {
  return (
    <div className="py-12">
      <EmptyState
        icon={<Compass className="size-7" />}
        title="Página no encontrada (404)"
        description="La ruta solicitada no existe dentro de NexShop. Puedes regresar al catálogo principal para continuar navegando."
        action={
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
          >
            Volver al catálogo
          </Link>
        }
      />
    </div>
  );
}
