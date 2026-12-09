import {
  AlertTriangle,
  CloudSun,
  ShoppingCart,
  Sparkles,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { WeatherSnapshot } from "@portfolio/weather";
import { Badge, Button, Card, Skeleton } from "@portfolio/ui";
import { sanitizeProductImageUrl, type Product } from "@/entities/product";
import { getWeatherMerchandising } from "@/features/weather-merchandising";
import { formatCategoryLabel, formatCurrency } from "@/shared";

/** Props de `WeatherPromoBanner`. */
export interface WeatherPromoBannerProps {
  weather: WeatherSnapshot | undefined;
  products: readonly Product[];
  onAddToCart: (product: Product) => void;
}

/** Recomienda productos y avisa sobre el envío según el clima. */
export function WeatherPromoBanner({
  weather,
  products,
  onAddToCart,
}: WeatherPromoBannerProps) {
  const merchandising = getWeatherMerchandising(weather, products, 4);
  const { shippingNotice, recommendedProducts } = merchandising;

  return (
    <section
      aria-label="Recomendaciones según el clima actual"
      className="rounded-card border border-separator bg-surface-elevated p-5 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Recomendado para el clima de hoy
            </Badge>
            <Badge tone="neutral">
              <CloudSun className="size-3.5" aria-hidden="true" />
              {weather
                ? `${Math.round(weather.temperatureC)}°C · ${weather.conditionLabel}`
                : "Selección inteligente"}
            </Badge>
          </div>
          <h2 className="font-display text-xl font-bold text-content-main">
            {merchandising.headline}
          </h2>
          <p className="max-w-2xl text-sm text-content-muted">
            {merchandising.subtitle}
          </p>
        </div>

        <div
          role={shippingNotice.hasDelayRisk ? "status" : undefined}
          className={
            shippingNotice.severity === "warning"
              ? "flex max-w-md items-start gap-2.5 rounded-control border border-separator bg-warning/15 px-3.5 py-2.5 text-xs text-content-main"
              : shippingNotice.severity === "success"
                ? "flex max-w-md items-start gap-2.5 rounded-control border border-separator bg-success/10 px-3.5 py-2.5 text-xs text-content-main"
                : "flex max-w-md items-start gap-2.5 rounded-control border border-separator bg-surface-elevated px-3.5 py-2.5 text-xs text-content-main"
          }
        >
          {shippingNotice.hasDelayRisk ? (
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-warning"
              aria-hidden="true"
            />
          ) : (
            <Truck
              className="mt-0.5 size-4 shrink-0 text-brand-primary"
              aria-hidden="true"
            />
          )}
          <div>
            <p className="font-semibold text-content-main">{shippingNotice.title}</p>
            <p className="mt-0.5 text-content-muted">{shippingNotice.message}</p>
          </div>
        </div>
      </div>

      {recommendedProducts.length > 0 ? (
        <div className="mt-5 grid min-h-[10.5rem] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedProducts.map((product) => (
            <Card
              key={product.id}
              className="flex flex-col justify-between gap-3 bg-surface-elevated/40 p-3"
            >
              <div className="flex items-start gap-3">
                <Link
                  to={`/product/${encodeURIComponent(product.id)}`}
                  className="shrink-0 overflow-hidden rounded-control bg-surface-elevated"
                >
                  <img
                    src={sanitizeProductImageUrl(product.thumbnail)}
                    alt={product.title}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="size-16 object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-brand-primary">
                    {merchandising.reasonBadge}
                  </p>
                  <Link
                    to={`/product/${encodeURIComponent(product.id)}`}
                    className="mt-0.5 line-clamp-2 text-sm font-semibold text-content-main hover:text-brand-primary"
                  >
                    {product.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-content-muted">
                    {formatCategoryLabel(product.category)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-separator pt-2.5">
                <span className="text-sm font-bold text-content-main tabular-nums">
                  {formatCurrency(product.price)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onAddToCart(product)}
                  aria-label={`Añadir producto sugerido ${product.title} al carrito`}
                >
                  <ShoppingCart className="size-3.5" aria-hidden="true" />
                  <span>Añadir</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="mt-5 grid min-h-[10.5rem] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[10.5rem] w-full rounded-card" />
          ))}
        </div>
      )}
    </section>
  );
}
