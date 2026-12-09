import { ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge, Button, Card } from "@portfolio/ui";
import { formatCategoryLabel, formatCurrency } from "@/shared";
import { sanitizeProductImageUrl } from "../model/schema";
import type { Product } from "../model/types";

/** Props de `ProductCard`. */
export interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  highlightReason?: string;
}

/** Tarjeta de producto del catálogo con acción para añadir al carrito. */
export function ProductCard({
  product,
  onAddToCart,
  highlightReason,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0 || !product.active;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const imageSrc = sanitizeProductImageUrl(product.thumbnail);

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        to={`/product/${encodeURIComponent(product.id)}`}
        className="group relative block aspect-[4/3] overflow-hidden bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        <img
          src={imageSrc}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.discountPercentage >= 5 && (
            <Badge tone="accent">-{Math.round(product.discountPercentage)}%</Badge>
          )}
          {isOutOfStock ? (
            <Badge tone="danger">Agotado</Badge>
          ) : isLowStock ? (
            <Badge tone="warning">Quedan {product.stock}</Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-content-muted">
          <span className="truncate font-medium">
            {formatCategoryLabel(product.category)}
          </span>
          <span
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-content-main tabular-nums"
            aria-label={`Valoración ${product.rating} de 5`}
          >
            <Star className="size-3.5 fill-current text-warning" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {highlightReason && (
          <p className="text-xs font-medium text-brand-primary">{highlightReason}</p>
        )}

        <div className="flex-1">
          <Link
            to={`/product/${encodeURIComponent(product.id)}`}
            className="line-clamp-2 text-base font-semibold text-content-main transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            {product.title}
          </Link>
          <p className="mt-1 line-clamp-2 text-xs text-content-muted">
            {product.description}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-separator pt-3">
          <div>
            <p className="text-lg font-bold text-content-main tabular-nums">
              {formatCurrency(product.price)}
            </p>
            <p className="text-xs text-content-muted">
              {isOutOfStock ? "Sin disponibilidad" : `Stock: ${product.stock}`}
            </p>
          </div>

          <Button
            size="sm"
            variant={isOutOfStock ? "secondary" : "primary"}
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            aria-label={
              isOutOfStock
                ? `${product.title} agotado`
                : `Añadir ${product.title} al carrito`
            }
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            <span>{isOutOfStock ? "Agotado" : "Añadir"}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
