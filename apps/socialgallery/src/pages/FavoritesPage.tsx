import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Heart, Images, Trash2 } from "lucide-react";
import { cn } from "@portfolio/shared";
import {
  Badge,
  Button,
  Card,
  CardFooter,
  EmptyState,
} from "@portfolio/ui";
import type { FavoriteSource } from "@/entities/photo";
import { useFavoritesStore } from "@/features/gallery-favorites";

type FavoritesFilter = "all" | FavoriteSource;

const FILTER_OPTIONS: readonly { value: FavoritesFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "picsum", label: "Fotografías" },
  { value: "cat", label: "Gatos" },
];

/** Página `/favorites` para gestionar los elementos guardados localmente en el navegador. */
export function FavoritesPage() {
  const [activeFilter, setActiveFilter] = useState<FavoritesFilter>("all");
  const items = useFavoritesStore((state) => state.items);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
  const clearFavorites = useFavoritesStore((state) => state.clearFavorites);

  const visibleItems = useMemo(
    () =>
      activeFilter === "all"
        ? items
        : items.filter((item) => item.source === activeFilter),
    [activeFilter, items],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-content-main sm:text-3xl">
              Mis Favoritos
            </h1>
            <Badge tone={items.length > 0 ? "accent" : "neutral"} className="tabular-nums">
              {items.length} {items.length === 1 ? "guardado" : "guardados"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-content-muted sm:text-base">
            Colección persistida en tu navegador (`localStorage`) validada con Zod v4. Funciona
            sin cuenta, sin API key y sin depender de conexión remota.
          </p>
        </div>

        {items.length > 0 && (
          <Button variant="danger" size="sm" onClick={clearFavorites}>
            <Trash2 className="size-4" aria-hidden="true" />
            Limpiar favoritos
          </Button>
        )}
      </header>

      {items.length > 0 && (
        <div
          role="tablist"
          aria-label="Filtrar favoritos por origen"
          className="inline-flex flex-wrap gap-1 rounded-control border border-separator bg-surface-elevated p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.value;
            const count =
              option.value === "all"
                ? items.length
                : items.filter((item) => item.source === option.value).length;

            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(option.value)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control px-3 py-1.5 text-sm font-medium motion-safe:transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                  isSelected
                    ? "bg-brand-primary text-brand-on"
                    : "text-content-muted hover:bg-surface-elevated hover:text-content-main",
                )}
              >
                <span>{option.label}</span>
                <span className="text-xs opacity-80 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="Todavía no tienes favoritos"
          description="Guarda fotografías del carrusel o imágenes de la galería y aparecerán aquí incluso al recargar la página."
          icon={<Heart className="size-6" />}
          action={
            <Link
              to="/gallery"
              className="inline-flex min-h-10 items-center gap-2 rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              <Images className="size-4" aria-hidden="true" />
              Explorar galería
            </Link>
          }
        />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title="Sin favoritos en esta categoría"
          description="Cambia de filtro o agrega nuevos elementos desde la galería."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveFilter("all")}
            >
              Ver todos los favoritos
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <Card className="flex h-full flex-col overflow-hidden">
                <div className="relative aspect-video w-full overflow-hidden bg-surface-elevated">
                  <img
                    src={item.imageUrl}
                    alt={`${item.title} — ${item.subtitle}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <Badge
                    tone={item.source === "picsum" ? "accent" : "neutral"}
                    className="absolute left-3 top-3"
                  >
                    {item.source === "picsum" ? "Foto" : "Gato"}
                  </Badge>
                </div>

                <CardFooter className="mt-auto flex-wrap gap-2 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-content-main">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-content-muted">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir origen externo de ${item.title} (se abre en una pestaña nueva)`}
                        className="inline-flex min-h-9 items-center justify-center rounded-control border border-separator bg-surface-elevated px-2.5 text-content-main hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                      >
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </a>
                    )}

                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label={`Quitar ${item.title} de favoritos`}
                      onClick={() => removeFavorite(item.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      <span>Quitar</span>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
