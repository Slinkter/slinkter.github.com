import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Cat,
  Heart,
  ImageOff,
  RefreshCw,
} from "lucide-react";
import { cn } from "@portfolio/shared";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  catToFavoriteInput,
  galleryRepository,
  type CatImage,
} from "@/entities/photo";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { CAT_BATCH_LIMIT, GALLERY_STALE_TIME_MS } from "@/shared";

function CatGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Cargando galería de gatos"
    >
      {Array.from({ length: CAT_BATCH_LIMIT }).map((_, index) => (
        <Card key={index} className="overflow-hidden">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex items-center justify-between p-3.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-24" />
          </div>
        </Card>
      ))}
    </div>
  );
}

/**
 * Galería visual de TheCatAPI en modo 100% keyless (sin API key),
 * con tarjetas compuestas, toggle de favoritos locales y respaldo limpio ante rate-limit.
 */
export function CatGalleryWidget() {
  const [batchNumber, setBatchNumber] = useState(1);
  const [brokenIds, setBrokenIds] = useState<ReadonlySet<string>>(() => new Set());

  const favoriteItems = useFavoritesStore((state) => state.items);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const catsQuery = useQuery({
    queryKey: ["socialgallery", "cats", batchNumber],
    queryFn: ({ signal }) => galleryRepository.getCatImages(CAT_BATCH_LIMIT, { signal }),
    staleTime: GALLERY_STALE_TIME_MS,
  });

  const response = catsQuery.data;
  const cats: readonly CatImage[] = response?.items ?? [];

  const handleLoadNewCats = () => {
    setBatchNumber((prev) => prev + 1);
    setBrokenIds(new Set());
  };

  const markBroken = (id: string) => {
    setBrokenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <section aria-labelledby="cat-gallery-heading" className="space-y-4">
      <Card>
        <CardHeader className="flex-wrap">
          <div className="flex items-center gap-2.5">
            <Cat className="size-5 text-brand-primary" aria-hidden="true" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="cat-gallery-heading"
                  className="font-display text-lg font-bold text-content-main"
                >
                  Galería Visual de Gatos
                </h2>
                <Badge tone="neutral">Modo demo local · Sin API key</Badge>
              </div>
              <p className="text-xs text-content-muted">
                Los favoritos se guardan en tu navegador y siguen disponibles sin conexión.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleLoadNewCats}
            disabled={catsQuery.isFetching}
          >
            <RefreshCw
              className={cn(
                "size-4",
                catsQuery.isFetching && "motion-safe:animate-spin",
              )}
              aria-hidden="true"
            />
            Cargar nuevos gatos
          </Button>
        </CardHeader>

        <CardBody className="space-y-4">
          {response?.isFallback && response.notice && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-separator bg-surface-elevated px-4 py-3 text-xs text-content-main sm:text-sm"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>{response.notice}</span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void catsQuery.refetch()}
              >
                Reintentar conexión
              </Button>
            </div>
          )}

          <StateBoundary
            isLoading={catsQuery.isLoading}
            isError={catsQuery.isError}
            isEmpty={cats.length === 0}
            loadingFallback={<CatGridSkeleton />}
            errorFallback={
              <div className="space-y-3">
                <ErrorState
                  title="No se pudo cargar la galería de gatos"
                  message={
                    catsQuery.error instanceof Error
                      ? catsQuery.error.message
                      : "La galería no respondió temporalmente. Tus favoritos locales siguen disponibles."
                  }
                  onRetry={() => void catsQuery.refetch()}
                  retryLabel="Reintentar"
                />
                <div className="text-center">
                  <Link
                    to="/favorites"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary hover:underline"
                  >
                    <Heart className="size-4" aria-hidden="true" />
                    Ir a mis favoritos guardados
                  </Link>
                </div>
              </div>
            }
            emptyFallback={
              <EmptyState
                title="Sin resultados en este lote"
                description="Intenta cargar un nuevo lote de imágenes de ejemplo."
                action={
                  <Button variant="secondary" size="sm" onClick={handleLoadNewCats}>
                    Cargar nuevos gatos
                  </Button>
                }
              />
            }
          >
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cats.map((cat) => {
                const favoriteId = `cat:${cat.id}`;
                const isSaved = favoriteItems.some((item) => item.id === favoriteId);

                return (
                  <li key={cat.id}>
                    <Card className="flex h-full flex-col overflow-hidden">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-elevated">
                        {brokenIds.has(cat.id) ? (
                          <div
                            role="img"
                            aria-label={`Imagen no disponible — ${cat.label}`}
                            className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-xs text-content-muted"
                          >
                            <ImageOff className="size-7" aria-hidden="true" />
                            <span>Imagen no disponible</span>
                          </div>
                        ) : (
                          <img
                            src={cat.url}
                            alt={`${cat.label} en la galería de SocialGallery`}
                            width={cat.width}
                            height={cat.height}
                            loading="lazy"
                            decoding="async"
                            onError={() => markBroken(cat.id)}
                            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 hover:scale-[1.03]"
                          />
                        )}
                      </div>

                      <CardFooter className="mt-auto gap-2 px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-content-main">
                            {cat.label}
                          </p>
                          <p className="truncate text-xs tabular-nums text-content-muted">
                            {cat.width} × {cat.height} px
                          </p>
                        </div>

                        <Button
                          variant={isSaved ? "primary" : "secondary"}
                          size="sm"
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Quitar ${cat.label} de favoritos`
                              : `Agregar ${cat.label} a favoritos`
                          }
                          onClick={() => toggleFavorite(catToFavoriteInput(cat))}
                          className="shrink-0"
                        >
                          <Heart
                            className={cn("size-4", isSaved && "fill-current")}
                            aria-hidden="true"
                          />
                          <span>{isSaved ? "Guardado" : "Favorito"}</span>
                        </Button>
                      </CardFooter>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </StateBoundary>
        </CardBody>
      </Card>
    </section>
  );
}
