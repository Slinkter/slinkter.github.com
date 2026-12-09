import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CloudOff, Flame, Search, Snowflake } from "lucide-react";
import { Badge, Button, Card, CardBody, Skeleton } from "@portfolio/ui";
import { useWeather, type VisitorWeatherState } from "@portfolio/weather";
import type { RecipeSummary } from "@/entities/recipe";
import {
  getDessertPairingForWeather,
  pickWeatherSuggestedRecipe,
} from "../model/pairing";

/** Props de `WeatherDessertBanner`. */
export interface WeatherDessertBannerProps {
  weatherState?: VisitorWeatherState;
  desserts: readonly RecipeSummary[];
  isDessertsLoading?: boolean;
  onSelectQuery?: (query: string) => void;
  renderRecipeActions?: (recipe: RecipeSummary) => ReactNode;
}

interface BannerViewProps {
  state: VisitorWeatherState;
  desserts: readonly RecipeSummary[];
  isDessertsLoading: boolean;
  onSelectQuery?: (query: string) => void;
  renderRecipeActions?: (recipe: RecipeSummary) => ReactNode;
}

function WeatherDessertBannerView({
  state,
  desserts,
  isDessertsLoading,
  onSelectQuery,
  renderRecipeActions,
}: BannerViewProps) {
  const { weather, isLoading, isError } = state;

  if (isLoading && !weather) {
    return (
      <section aria-labelledby="weather-pairing-heading">
        <Card className="min-h-[12rem]">
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-6 w-72" />
                <Skeleton className="h-4 w-96 max-w-full" />
              </div>
              <Skeleton className="hidden h-24 w-44 sm:block" />
            </div>
          </CardBody>
        </Card>
      </section>
    );
  }

  const profile = weather ? getDessertPairingForWeather(weather) : null;
  const suggestedRecipe = profile
    ? pickWeatherSuggestedRecipe(desserts, profile)
    : desserts[0] ?? null;

  return (
    <section aria-labelledby="weather-pairing-heading">
      <Card className="min-h-[12rem] overflow-hidden border-separator bg-surface-elevated">
        <CardBody className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {profile ? (
                <Badge tone={profile.mode === "fresh" ? "accent" : "warning"}>
                  {profile.mode === "fresh" ? (
                    <Snowflake className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Flame className="size-3.5" aria-hidden="true" />
                  )}
                  <span>{profile.badgeLabel}</span>
                </Badge>
              ) : (
                <Badge tone="neutral">
                  <CloudOff className="size-3.5" aria-hidden="true" />
                  <span>Sugerencia destacada</span>
                </Badge>
              )}
              <span className="text-xs font-medium text-content-muted">
                Maridaje por clima simulado
              </span>
            </div>

            <div className="space-y-1">
              <h2
                id="weather-pairing-heading"
                className="font-display text-xl font-bold text-content-main sm:text-2xl"
              >
                {profile
                  ? profile.headline
                  : "Postre destacado del catálogo DevBites"}
              </h2>
              <p className="text-sm text-content-muted">
                {profile
                  ? profile.description
                  : isError
                    ? "El clima no está disponible en este momento, pero puedes explorar nuestros postres destacados."
                    : "Explora sugerencias de postres curadas para acompañar tu sesión de código."}
              </p>
            </div>

            {profile && onSelectQuery && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-content-muted">
                  Búsquedas sugeridas:
                </span>
                {profile.suggestedQueries.map((query) => (
                  <Button
                    key={query}
                    variant="secondary"
                    size="sm"
                    onClick={() => onSelectQuery(query)}
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    <span>Buscar “{query}”</span>
                  </Button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            {isDessertsLoading && !suggestedRecipe ? (
              <div className="flex items-center gap-4 rounded-control border border-separator bg-surface-elevated p-3">
                <Skeleton className="h-20 w-24 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ) : suggestedRecipe ? (
              <div className="flex flex-col gap-3 rounded-control border border-separator bg-surface-elevated p-3.5 sm:flex-row sm:items-center">
                <Link
                  to={`/recipe/${encodeURIComponent(suggestedRecipe.id)}`}
                  className="block aspect-video w-full shrink-0 overflow-hidden rounded-control bg-surface-elevated sm:h-24 sm:w-32 sm:aspect-auto"
                >
                  <img
                    src={
                      suggestedRecipe.thumbnail.includes("themealdb.com/images/media/meals/") &&
                      !suggestedRecipe.thumbnail.endsWith("/preview")
                        ? `${suggestedRecipe.thumbnail}/preview`
                        : suggestedRecipe.thumbnail
                    }
                    alt={suggestedRecipe.title}
                    width={128}
                    height={96}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="text-xs font-medium text-content-muted">
                      Postre sugerido para este clima
                    </p>
                    <h3 className="truncate font-display text-base font-semibold text-content-main">
                      <Link
                        to={`/recipe/${encodeURIComponent(suggestedRecipe.id)}`}
                        className="hover:text-brand-primary hover:underline"
                      >
                        {suggestedRecipe.title}
                      </Link>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/recipe/${encodeURIComponent(suggestedRecipe.id)}`}
                      className="inline-flex min-h-10 items-center gap-1 py-1 text-xs font-semibold text-brand-primary hover:underline"
                    >
                      <span>Ver receta</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    {renderRecipeActions?.(suggestedRecipe)}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </CardBody>
      </Card>
    </section>
  );
}

function ManagedWeatherDessertBanner(
  props: Omit<WeatherDessertBannerProps, "weatherState">,
) {
  const weatherState = useWeather();
  return (
    <WeatherDessertBannerView
      state={weatherState}
      desserts={props.desserts}
      isDessertsLoading={props.isDessertsLoading ?? false}
      onSelectQuery={props.onSelectQuery}
      renderRecipeActions={props.renderRecipeActions}
    />
  );
}

/**
 * Banner de maridaje entre el clima actual (`@portfolio/weather`) y postres sugeridos.
 * Acepta un estado compartido de `useWeather()` para evitar peticiones duplicadas.
 */
export function WeatherDessertBanner({
  weatherState,
  desserts,
  isDessertsLoading = false,
  onSelectQuery,
  renderRecipeActions,
}: WeatherDessertBannerProps) {
  if (weatherState) {
    return (
      <WeatherDessertBannerView
        state={weatherState}
        desserts={desserts}
        isDessertsLoading={isDessertsLoading}
        onSelectQuery={onSelectQuery}
        renderRecipeActions={renderRecipeActions}
      />
    );
  }

  return (
    <ManagedWeatherDessertBanner
      desserts={desserts}
      isDessertsLoading={isDessertsLoading}
      onSelectQuery={onSelectQuery}
      renderRecipeActions={renderRecipeActions}
    />
  );
}
