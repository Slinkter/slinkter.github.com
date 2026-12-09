import { useCallback, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  galleryRepository,
  photoToFavoriteInput,
  type PicsumPhoto,
} from "@/entities/photo";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { GALLERY_STALE_TIME_MS, PICSUM_PAGE_LIMIT } from "@/shared";

function CarouselSkeleton() {
  return (
    <div className="space-y-4" aria-label="Cargando carrusel fotográfico">
      <Skeleton className="aspect-video w-full rounded-card" />
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
        {Array.from({ length: 12 }).map((_, index) => (
          <Skeleton key={index} className="aspect-video w-full" />
        ))}
      </div>
    </div>
  );
}

/**
 * Carrusel fotográfico accesible en Tailwind CSS v4 puro (sin Material Tailwind).
 * Soporta navegación por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`),
 * miniaturas, fallback de imagen rota y guardado en favoritos.
 */
export function PhotoCarouselWidget() {
  const [page, setPage] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenIds, setBrokenIds] = useState<ReadonlySet<string>>(() => new Set());

  const favoriteItems = useFavoritesStore((state) => state.items);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const photosQuery = useQuery({
    queryKey: ["socialgallery", "picsum", page],
    queryFn: ({ signal }) =>
      galleryRepository.getCarouselPhotos(page, PICSUM_PAGE_LIMIT, { signal }),
    staleTime: GALLERY_STALE_TIME_MS,
  });

  const photos: readonly PicsumPhoto[] = photosQuery.data ?? [];
  const total = photos.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const activePhoto = photos[safeIndex];

  const goPrevious = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goFirst = useCallback(() => {
    if (total === 0) return;
    setActiveIndex(0);
  }, [total]);

  const goLast = useCallback(() => {
    if (total === 0) return;
    setActiveIndex(total - 1);
  }, [total]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (total === 0) return;

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        goNext();
        break;
      case "ArrowLeft":
        event.preventDefault();
        goPrevious();
        break;
      case "Home":
        event.preventDefault();
        goFirst();
        break;
      case "End":
        event.preventDefault();
        goLast();
        break;
      default:
        break;
    }
  };

  const handleNextBatch = () => {
    setPage((prev) => (prev >= 10 ? 1 : prev + 1));
    setActiveIndex(0);
    setBrokenIds(new Set());
  };

  const markBroken = (photoId: string) => {
    setBrokenIds((prev) => {
      if (prev.has(photoId)) return prev;
      const next = new Set(prev);
      next.add(photoId);
      return next;
    });
  };

  const activeFavoriteId = activePhoto ? `picsum:${activePhoto.id}` : "";
  const isActiveFavorite = activePhoto
    ? favoriteItems.some((item) => item.id === activeFavoriteId)
    : false;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Galería fotográfica destacada"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
    >
      <Card>
        <CardHeader className="flex-wrap">
          <div className="flex items-center gap-2.5">
            <Camera className="size-5 text-brand-primary" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-content-main">
                Carrusel Fotográfico
              </h2>
              <p className="text-xs text-content-muted">
                Usa flechas ← / →, Inicio o Fin para navegar por teclado
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {total > 0 && (
              <Badge tone="neutral" className="tabular-nums">
                {safeIndex + 1} / {total}
              </Badge>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNextBatch}
              disabled={photosQuery.isFetching}
            >
              <RefreshCw
                className={cn(
                  "size-4",
                  photosQuery.isFetching && "motion-safe:animate-spin",
                )}
                aria-hidden="true"
              />
              Cargar otro lote
            </Button>
          </div>
        </CardHeader>

        <CardBody className="space-y-4">
          <StateBoundary
            isLoading={photosQuery.isLoading}
            isError={photosQuery.isError}
            isEmpty={total === 0}
            loadingFallback={<CarouselSkeleton />}
            errorFallback={
              <ErrorState
                title="No se pudo cargar el carrusel"
                message={
                  photosQuery.error instanceof Error
                    ? photosQuery.error.message
                    : "Ocurrió un error al cargar las fotografías."
                }
                onRetry={() => void photosQuery.refetch()}
                retryLabel="Reintentar galería"
              />
            }
            emptyFallback={
              <EmptyState
                title="Sin fotografías disponibles"
                description="No hay fotografías para este lote."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void photosQuery.refetch()}
                  >
                    Reintentar galería
                  </Button>
                }
              />
            }
          >
            {activePhoto && (
              <div className="space-y-4">
                {/* Visor principal con relación 16:9 fija para evitar CLS */}
                <div className="relative overflow-hidden rounded-card border border-separator bg-surface-elevated">
                  <div className="aspect-video w-full">
                    {brokenIds.has(activePhoto.id) ? (
                      <div
                        role="img"
                        aria-label={`Imagen no disponible — ${activePhoto.author}`}
                        className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-content-muted"
                      >
                        <ImageOff className="size-10" aria-hidden="true" />
                        <p className="text-sm font-medium text-content-main">
                          Imagen no disponible — {activePhoto.author}
                        </p>
                      </div>
                    ) : (
                      <img
                        key={activePhoto.id}
                        src={activePhoto.imageUrl}
                        alt={`Fotografía de ${activePhoto.author} (${safeIndex + 1} de ${total})`}
                        width={960}
                        height={540}
                        loading="eager"
                        fetchPriority="high"
                        onError={() => markBroken(activePhoto.id)}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  {/* Controles Anterior / Siguiente */}
                  <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 items-center justify-between gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={goPrevious}
                      aria-label="Fotografía anterior"
                      className="pointer-events-auto min-h-11 rounded-full bg-surface-elevated/90 shadow-sm backdrop-blur hover:bg-surface-elevated"
                    >
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={goNext}
                      aria-label="Fotografía siguiente"
                      className="pointer-events-auto min-h-11 rounded-full bg-surface-elevated/90 shadow-sm backdrop-blur hover:bg-surface-elevated"
                    >
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {/* Pie de foto, región aria-live y acciones */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-separator bg-surface-elevated/60 px-4 py-3">
                  <div aria-live="polite" className="min-w-0">
                    <p className="text-sm font-semibold text-content-main">
                      Foto {safeIndex + 1} de {total} — Autor: {activePhoto.author}
                    </p>
                    <p className="text-xs text-content-muted tabular-nums">
                      Resolución original: {activePhoto.width} × {activePhoto.height} px · Lote #{page}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant={isActiveFavorite ? "primary" : "secondary"}
                      size="sm"
                      aria-pressed={isActiveFavorite}
                      aria-label={
                        isActiveFavorite
                          ? `Quitar fotografía de ${activePhoto.author} de favoritos`
                          : `Agregar fotografía de ${activePhoto.author} a favoritos`
                      }
                      onClick={() => toggleFavorite(photoToFavoriteInput(activePhoto))}
                    >
                      <Heart
                        className={cn("size-4", isActiveFavorite && "fill-current")}
                        aria-hidden="true"
                      />
                      <span>{isActiveFavorite ? "En favoritos" : "Guardar favorito"}</span>
                    </Button>

                    {activePhoto.pageUrl && (
                      <a
                        href={activePhoto.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-3 py-1.5 text-sm font-medium text-content-main hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                      >
                        <span>Ver original<span className="sr-only"> (se abre en una pestaña nueva)</span></span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Tira de miniaturas seleccionables */}
                <div
                  role="group"
                  aria-label="Miniaturas del carrusel"
                  className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12"
                >
                  {photos.map((photo, index) => {
                    const isCurrent = index === safeIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`Ir a foto ${index + 1} de ${total}`}
                        aria-current={isCurrent ? "true" : undefined}
                        className={cn(
                          "group relative aspect-video cursor-pointer overflow-hidden rounded-control border-2 bg-surface-elevated motion-safe:transition-all",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated",
                          isCurrent
                            ? "border-brand-primary opacity-100 ring-1 ring-brand-primary"
                            : "border-transparent opacity-70 hover:opacity-100",
                        )}
                      >
                        <img
                          src={photo.thumbnailUrl}
                          alt=""
                          width={160}
                          height={90}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <span className="sr-only">
                          {photo.author} ({index + 1} de {total})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </StateBoundary>
        </CardBody>
      </Card>
    </section>
  );
}
