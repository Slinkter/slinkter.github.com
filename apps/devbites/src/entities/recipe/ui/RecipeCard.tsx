import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import { Badge, Card, CardBody, CardFooter } from "@portfolio/ui";
import type { RecipeSummary } from "../model/types";

/** Props de `RecipeCard`. */
export interface RecipeCardProps {
  recipe: RecipeSummary;
  actions?: ReactNode;
  badgeText?: string;
}

const toThumbnailUrl = (url: string): string =>
  url.includes("themealdb.com/images/media/meals/") && !url.endsWith("/preview")
    ? `${url}/preview`
    : url;

/** Tarjeta accesible de receta con imagen fija `aspect-video` para prevenir CLS. */
export function RecipeCard({ recipe, actions, badgeText }: RecipeCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        to={`/recipe/${encodeURIComponent(recipe.id)}`}
        className="relative block aspect-video w-full overflow-hidden bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
      >
        {recipe.thumbnail ? (
          <img
            src={toThumbnailUrl(recipe.thumbnail)}
            alt={recipe.title}
            width={400}
            height={225}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-content-muted">
            <UtensilsCrossed className="size-8" aria-hidden="true" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge tone="neutral" className="bg-surface-elevated/90 backdrop-blur">
            {badgeText ?? recipe.category}
          </Badge>
          {recipe.area && (
            <Badge tone="accent" className="shadow-xs">
              {recipe.area}
            </Badge>
          )}
        </div>
      </Link>

      <CardBody className="flex flex-1 flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="line-clamp-2 font-display text-base font-semibold text-content-main">
            <Link
              to={`/recipe/${encodeURIComponent(recipe.id)}`}
              className="hover:text-brand-primary hover:underline"
            >
              {recipe.title}
            </Link>
          </h3>
        </div>

        <Link
          to={`/recipe/${encodeURIComponent(recipe.id)}`}
          className="inline-flex min-h-10 items-center gap-1.5 py-1.5 text-sm font-medium text-brand-primary hover:underline"
        >
          <span>Ver receta e ingredientes</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </CardBody>

      {actions && (
        <CardFooter className="flex-wrap gap-2 bg-surface-elevated/40">
          {actions}
        </CardFooter>
      )}
    </Card>
  );
}
