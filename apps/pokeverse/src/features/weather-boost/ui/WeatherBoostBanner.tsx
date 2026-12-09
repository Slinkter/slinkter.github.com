import { CloudAlert, Filter, RefreshCw, Sparkles, X } from "lucide-react";
import { cn } from "@portfolio/shared";
import { Button, Skeleton } from "@portfolio/ui";
import { useWeather, type VisitorWeatherState } from "@portfolio/weather";
import { POKEMON_TYPE_LABELS, type PokemonTypeName } from "@/entities/pokemon";
import {
  getWeatherBoostedTypes,
  getWeatherConditionLabel,
} from "../model/getWeatherBoostedTypes";

/** Props de `WeatherBoostBanner`. */
export interface WeatherBoostBannerProps {
  readonly weatherState?: VisitorWeatherState;
  readonly activeTypes: readonly PokemonTypeName[];
  readonly onSelectType: (type: PokemonTypeName) => void;
  readonly onApplyBoostedTypes: (types: readonly PokemonTypeName[]) => void;
  readonly onClearFilter: () => void;
}

function WeatherBoostBannerView({
  state,
  activeTypes,
  onSelectType,
  onApplyBoostedTypes,
  onClearFilter,
}: {
  readonly state: VisitorWeatherState;
  readonly activeTypes: readonly PokemonTypeName[];
  readonly onSelectType: (type: PokemonTypeName) => void;
  readonly onApplyBoostedTypes: (types: readonly PokemonTypeName[]) => void;
  readonly onClearFilter: () => void;
}) {
  const { weather, isLoading, isError, refetch } = state;

  if (isLoading && !weather) {
    return (
      <section
        aria-label="Tipos Pokémon potenciados por clima"
        className="rounded-card border border-separator bg-surface-elevated p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-4 w-52" />
            <Skeleton className="h-3 w-72" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-36" />
          </div>
        </div>
      </section>
    );
  }

  if (isError && !weather) {
    return (
      <section
        aria-label="Tipos Pokémon potenciados por clima"
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-separator bg-surface-elevated px-4 py-3 text-sm text-content-muted"
      >
        <div className="flex items-center gap-2">
          <CloudAlert className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            El pronóstico del clima no está disponible ahora; el catálogo Pokémon sigue operativo.
          </span>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Reintentar clima
        </Button>
      </section>
    );
  }

  if (!weather) {
    return null;
  }

  const boostedTypes = getWeatherBoostedTypes(weather);
  const conditionLabel = getWeatherConditionLabel(weather.condition);
  const isAllBoostedActive =
    boostedTypes.length > 0 &&
    activeTypes.length === boostedTypes.length &&
    boostedTypes.every((typeName) => activeTypes.includes(typeName));

  const handleToggleAllBoosted = () => {
    if (isAllBoostedActive) {
      onClearFilter();
    } else {
      onApplyBoostedTypes(boostedTypes);
    }
  };

  return (
    <section
      aria-label="Tipos Pokémon potenciados por el clima"
      className="rounded-card border border-separator bg-surface-elevated p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-2.5 py-0.5 text-xs font-semibold text-brand-on">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Clima activo: {conditionLabel}
            </span>
            <span className="text-xs font-medium text-content-muted">
              {weather.location.label} · {Math.round(weather.temperatureC)}°C
            </span>
          </div>
          <h2 className="text-base font-semibold text-content-main">
            Tipos Pokémon potenciados ahora
          </h2>
          <p className="text-sm text-content-muted">
            Pulsa un tipo para filtrarlo al instante o aplica todos los tipos favorecidos por el clima actual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {boostedTypes.map((typeName) => {
            const isPressed = activeTypes.includes(typeName);
            return (
              <button
                key={typeName}
                type="button"
                aria-pressed={isPressed}
                onClick={() => onSelectType(typeName)}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-control border px-3 py-1.5 text-sm font-medium transition-colors",
                  isPressed
                    ? "border-transparent bg-brand-primary text-brand-on"
                    : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section",
                )}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>{POKEMON_TYPE_LABELS[typeName]}</span>
              </button>
            );
          })}

          <Button
            variant={isAllBoostedActive ? "secondary" : "primary"}
            size="sm"
            aria-pressed={isAllBoostedActive}
            onClick={handleToggleAllBoosted}
            className="min-h-10"
          >
            {isAllBoostedActive ? (
              <>
                <X className="size-4" aria-hidden="true" />
                Quitar filtro de clima
              </>
            ) : (
              <>
                <Filter className="size-4" aria-hidden="true" />
                Filtrar potenciados
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}

function ManagedWeatherBoostBanner(
  props: Omit<WeatherBoostBannerProps, "weatherState">,
) {
  const weatherState = useWeather();
  return <WeatherBoostBannerView state={weatherState} {...props} />;
}

/**
 * Banner interactivo que conecta `@portfolio/weather` con el filtrado rápido del catálogo Pokémon.
 */
export function WeatherBoostBanner({
  weatherState,
  ...rest
}: WeatherBoostBannerProps) {
  if (weatherState) {
    return <WeatherBoostBannerView state={weatherState} {...rest} />;
  }
  return <ManagedWeatherBoostBanner {...rest} />;
}
