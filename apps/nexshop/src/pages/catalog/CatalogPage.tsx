import { useEffect, useId, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { WeatherSnapshot } from "@portfolio/weather";
import {
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  ProductCard,
  productQueryKeys,
  productRepository,
  type Product,
} from "@/entities/product";
import { useCartStore } from "@/features/cart";
import { formatCategoryLabel } from "@/shared";
import { WeatherPromoBanner } from "@/widgets/weather-promo-banner";

type SortOption = "featured" | "price-asc" | "price-desc" | "rating-desc";

const PAGE_SIZE = 12;

export interface CatalogPageProps {
  weather: WeatherSnapshot | undefined;
}

/** Catálogo con búsqueda, filtros, orden y carga progresiva. */
export function CatalogPage({ weather }: CatalogPageProps) {
  const searchId = useId();
  const categoryId = useId();
  const sortId = useId();

  const addItem = useCartStore((state) => state.addItem);

  const [rawSearch, setRawSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(rawSearch.trim().toLowerCase());
      setVisibleCount(PAGE_SIZE);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [rawSearch]);

  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: productQueryKeys.list(false),
    queryFn: ({ signal }) =>
      productRepository.listProducts({ includeInactive: false, signal }),
  });

  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((item) => item.category))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const matches = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!debouncedSearch) return true;
      const haystack =
        `${product.title} ${product.description} ${product.brand} ${product.category}`.toLowerCase();
      return haystack.includes(debouncedSearch);
    });

    const sorted = [...matches];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "featured":
      default:
        break;
    }

    return sorted;
  }, [products, selectedCategory, debouncedSearch, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const hasActiveFilters =
    rawSearch.trim().length > 0 ||
    selectedCategory !== "all" ||
    sortBy !== "featured";

  const handleResetFilters = () => {
    setRawSearch("");
    setDebouncedSearch("");
    setSelectedCategory("all");
    setSortBy("featured");
    setVisibleCount(PAGE_SIZE);
  };

  const handleAddToCart = (product: Product) => {
    addItem(product, 1);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-content-main sm:text-4xl">
          Catálogo NexShop
        </h1>
        <p className="max-w-2xl text-sm text-content-muted sm:text-base">
          Explora un catálogo de ejemplo con control de stock,
          merchandising adaptado al clima y checkout simulado seguro.
        </p>
      </header>

      <WeatherPromoBanner
        weather={weather}
        products={products}
        onAddToCart={handleAddToCart}
      />

      <section
        aria-label="Filtros y búsqueda del catálogo"
        className="rounded-card border border-separator bg-surface-elevated p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor={searchId}
              className="mb-1.5 block text-xs font-semibold text-content-muted"
            >
              Buscar productos
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-content-muted"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={rawSearch}
                onChange={(event) => setRawSearch(event.target.value)}
                placeholder="Buscar por nombre, marca o categoría..."
                className="min-h-11 w-full rounded-control border border-content-muted bg-surface-elevated py-2 pr-9 pl-9 text-sm text-content-main placeholder:text-content-muted"
              />
              {rawSearch.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRawSearch("");
                    setDebouncedSearch("");
                  }}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-control text-content-muted hover:bg-surface-elevated hover:text-content-main"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor={categoryId}
              className="mb-1.5 block text-xs font-semibold text-content-muted"
            >
              Categoría
            </label>
            <select
              id={categoryId}
              value={selectedCategory}
              onChange={(event) => {
                setSelectedCategory(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="min-h-11 w-full rounded-control border border-content-muted bg-surface-elevated px-3 py-2 text-sm text-content-main"
            >
              <option value="all">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {formatCategoryLabel(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor={sortId}
              className="mb-1.5 block text-xs font-semibold text-content-muted"
            >
              Ordenar por
            </label>
            <select
              id={sortId}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="min-h-11 w-full rounded-control border border-content-muted bg-surface-elevated px-3 py-2 text-sm text-content-main"
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="rating-desc">Mejor valorados</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-3 text-xs text-content-muted">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Mostrando{" "}
            <strong className="font-semibold text-content-main tabular-nums">
              {visibleProducts.length}
            </strong>{" "}
            de{" "}
            <strong className="font-semibold text-content-main tabular-nums">
              {filteredProducts.length}
            </strong>{" "}
            productos
          </span>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
      </section>

      <StateBoundary
        isLoading={isLoading}
        isError={isError}
        isEmpty={!isLoading && !isError && filteredProducts.length === 0}
        loadingFallback={
          <div
            aria-label="Cargando catálogo de productos"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-card border border-separator bg-surface-elevated p-4"
              >
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        }
        errorFallback={
          <ErrorState
            title="Error al cargar el catálogo"
            message={
              error instanceof Error
                ? error.message
                : "No fue posible obtener los productos en este momento."
            }
            onRetry={() => void refetch()}
          />
        }
        emptyFallback={
          <EmptyState
            title="Sin resultados para tu búsqueda"
            description="No encontramos productos que coincidan con los filtros seleccionados. Prueba con otro término o limpia los filtros."
            action={
              <Button variant="secondary" onClick={handleResetFilters}>
                Limpiar filtros
              </Button>
            }
          />
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Cargar más productos ({filteredProducts.length - visibleCount}{" "}
                restantes)
              </Button>
            </div>
          )}
        </div>
      </StateBoundary>
    </div>
  );
}
