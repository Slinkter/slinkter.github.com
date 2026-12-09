import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  productQueryKeys,
  productRepository,
  sanitizeProductImageUrl,
} from "@/entities/product";
import { useCartStore } from "@/features/cart";
import { formatCategoryLabel, formatCurrency } from "@/shared";

/** Detalle del producto indicado en la ruta. */
export function ProductDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const addItem = useCartStore((state) => state.addItem);
  const openDrawer = useCartStore((state) => state.openDrawer);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: productQueryKeys.detail(id),
    queryFn: ({ signal }) => productRepository.getProductById(id, signal),
    enabled: id.length > 0,
  });

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const safeList = product.images.map(sanitizeProductImageUrl);
    return safeList.length > 0
      ? safeList
      : [sanitizeProductImageUrl(product.thumbnail)];
  }, [product]);

  const activeImage =
    galleryImages[selectedImageIndex] ??
    galleryImages[0] ??
    sanitizeProductImageUrl(product?.thumbnail);

  const maxStock = product?.stock ?? 0;
  const clampedQuantity = Math.min(Math.max(1, quantity), Math.max(1, maxStock));
  const isOutOfStock = !product || !product.active || product.stock <= 0;

  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;
    addItem(product, clampedQuantity);
    setJustAdded(true);
    openDrawer();
  };

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta de navegación">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver al catálogo
        </Link>
      </nav>

      <StateBoundary
        isLoading={isLoading}
        isError={isError}
        isEmpty={!isLoading && !isError && !product}
        loadingFallback={
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-48" />
            </div>
          </div>
        }
        errorFallback={
          <ErrorState
            title="No pudimos cargar el producto"
            message={
              error instanceof Error
                ? error.message
                : "Ocurrió un error al consultar el detalle del artículo."
            }
            onRetry={() => void refetch()}
          />
        }
        emptyFallback={
          <EmptyState
            title="Producto no encontrado"
            description="El artículo que buscas no existe o fue retirado del catálogo."
            action={
              <Link
                to="/"
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
              >
                Explorar catálogo
              </Link>
            }
          />
        }
      >
        {product && (
          <Card className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="overflow-hidden rounded-card border border-separator bg-surface-elevated">
                <img
                  src={activeImage}
                  alt={product.title}
                  className="aspect-square w-full object-cover"
                />
              </div>

              {galleryImages.length > 1 && (
                <div
                  className="flex gap-2 overflow-x-auto pb-1"
                  role="list"
                  aria-label="Galería de imágenes del producto"
                >
                  {galleryImages.map((imageUrl, idx) => (
                    <button
                      key={`${imageUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      aria-label={`Ver imagen ${idx + 1} de ${product.title}`}
                      aria-current={idx === selectedImageIndex ? "true" : undefined}
                      className={
                        idx === selectedImageIndex
                          ? "size-16 shrink-0 cursor-pointer overflow-hidden rounded-control border-2 border-brand-primary"
                          : "size-16 shrink-0 cursor-pointer overflow-hidden rounded-control border border-separator opacity-75 hover:opacity-100"
                      }
                    >
                      <img
                        src={imageUrl}
                        alt=""
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">
                    {formatCategoryLabel(product.category)}
                  </Badge>
                  <Badge tone="neutral">{product.brand}</Badge>
                  {product.discountPercentage >= 5 && (
                    <Badge tone="accent">
                      -{Math.round(product.discountPercentage)}%
                    </Badge>
                  )}
                </div>

                <h1 className="font-display text-2xl font-bold text-content-main sm:text-3xl">
                  {product.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <span
                    className="inline-flex items-center gap-1 font-semibold text-content-main tabular-nums"
                    aria-label={`Valoración ${product.rating} de 5`}
                  >
                    <Star
                      className="size-4 fill-current text-warning"
                      aria-hidden="true"
                    />
                    {product.rating.toFixed(1)} / 5.0
                  </span>

                  <Badge tone={isOutOfStock ? "danger" : "success"}>
                    {isOutOfStock
                      ? "Agotado"
                      : `${product.stock} unidades disponibles`}
                  </Badge>
                </div>

                <p className="text-3xl font-bold text-content-main tabular-nums">
                  {formatCurrency(product.price)}
                </p>

                <p className="leading-relaxed text-sm text-content-muted sm:text-base">
                  {product.description}
                </p>
              </div>

              <div className="space-y-4 border-t border-separator pt-5">
                {!isOutOfStock && (
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-content-main">
                      Cantidad
                    </span>
                    <div className="inline-flex items-center gap-2 rounded-control border border-separator bg-surface-elevated p-1">
                      <button
                        type="button"
                        disabled={clampedQuantity <= 1}
                        onClick={() =>
                          setQuantity((prev) => Math.max(1, prev - 1))
                        }
                        aria-label="Disminuir cantidad"
                        className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-control text-content-main hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="size-4" aria-hidden="true" />
                      </button>
                      <span
                        className="min-w-8 text-center text-sm font-semibold tabular-nums"
                        aria-live="polite"
                      >
                        {clampedQuantity}
                      </span>
                      <button
                        type="button"
                        disabled={clampedQuantity >= product.stock}
                        onClick={() =>
                          setQuantity((prev) =>
                            Math.min(product.stock, prev + 1),
                          )
                        }
                        aria-label="Aumentar cantidad"
                        className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-control text-content-main hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button
                    size="lg"
                    disabled={isOutOfStock}
                    onClick={handleAddToCart}
                    className="flex-1"
                  >
                    <ShoppingCart className="size-5" aria-hidden="true" />
                    <span>
                      {isOutOfStock ? "Agotado" : "Añadir al carrito"}
                    </span>
                  </Button>
                </div>

                {justAdded && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary"
                  >
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Añadido correctamente a tu carrito.
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}
      </StateBoundary>
    </div>
  );
}
