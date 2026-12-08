import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Ruler, Scale, WifiOff } from "lucide-react";
import { cn, isAppError } from "@portfolio/shared";
import {
  Badge,
  Card,
  CardBody,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import { usePrefersReducedMotion } from "@/shared";
import {
  formatPokemonId,
  formatPokemonName,
  getPokemonTypeTone,
  MAX_BASE_STAT,
  POKEMON_TYPE_LABELS,
  usePokemonDetail,
  type PokemonStat,
} from "@/entities/pokemon";
import {
  getWeatherBoostedTypes,
  isPokemonWeatherBoosted,
  WeatherBoostBadge,
} from "@/features/weather-boost";
import {
  FavoriteToggleButton,
  pokemonToCollectibleDraft,
} from "@/features/collectibles-deck";
import { usePokeVerseWeather } from "@/widgets/pokeverse-layout";

function PokemonStatBars({
  stats,
  pokemonId,
}: {
  readonly stats: readonly PokemonStat[];
  readonly pokemonId: number;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [animatedId, setAnimatedId] = useState<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const frameId = requestAnimationFrame(() => {
      setAnimatedId(pokemonId);
    });

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [pokemonId, prefersReducedMotion]);

  const isExpanded = prefersReducedMotion || animatedId === pokemonId;

  return (
    <ul className="space-y-3" aria-label="Estadísticas base">
      {stats.map((stat) => {
        const ratio = Math.min(1, Math.max(0, stat.baseStat / MAX_BASE_STAT));
        const scale = isExpanded ? ratio : 0;

        return (
          <li key={stat.name} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-content-main">{stat.label}</span>
              <span className="font-semibold tabular-nums text-content-muted">
                {stat.baseStat} / {MAX_BASE_STAT}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={stat.label}
              aria-valuemin={0}
              aria-valuemax={MAX_BASE_STAT}
              aria-valuenow={stat.baseStat}
              className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated"
            >
              <div
                data-testid={`stat-bar-${stat.name}`}
                style={{ transform: `scaleX(${scale})` }}
                className={cn(
                  "h-full w-full origin-left rounded-full bg-brand-primary",
                  !prefersReducedMotion &&
                    "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out",
                )}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function PokemonDetailSkeleton() {
  return (
    <div role="status" aria-label="Cargando detalle de Pokémon" className="space-y-6">
      <span className="sr-only">Cargando detalle del Pokémon…</span>
      <Skeleton className="h-9 w-36" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-card" />
        <div className="space-y-4 rounded-card border border-separator bg-surface-elevated p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    </div>
  );
}

/** Vista de detalle para un Pokémon con estadísticas base escaladas vía `scaleX`. */
export function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const weatherState = usePokeVerseWeather();
  const { data, isLoading, isError, error, refetch } = usePokemonDetail(id);

  const boostedTypes = getWeatherBoostedTypes(weatherState.weather);
  const errorMessage = isAppError(error)
    ? error.code === "notFound"
      ? `No encontramos ningún Pokémon con el identificador "${id ?? ""}".`
      : error.message
    : "No se pudo cargar la ficha del Pokémon.";

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-control px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-elevated hover:text-content-main"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a la Pokédex
        </Link>
      </div>

      <StateBoundary
        isLoading={isLoading}
        isError={isError || !data}
        loadingFallback={<PokemonDetailSkeleton />}
        errorFallback={
          <ErrorState
            title="Pokémon no disponible"
            message={errorMessage}
            onRetry={() => void refetch()}
          />
        }
      >
        {data ? (
          <div className="space-y-5">
            {data.source === "seed" ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 rounded-card border border-separator bg-surface-elevated px-4 py-3 text-sm text-content-main"
              >
                <WifiOff className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  Mostrando ficha desde el respaldo offline de Gen 1.
                </span>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="flex flex-col items-center justify-center bg-surface-elevated p-8 lg:col-span-5">
                <span className="self-start rounded-full bg-surface-elevated px-3 py-1 text-xs font-semibold tabular-nums text-content-muted">
                  {formatPokemonId(data.pokemon.id)}
                </span>
                <img
                  src={data.pokemon.spriteUrl}
                  alt={`Ilustración oficial de ${formatPokemonName(data.pokemon.name)}`}
                  width={320}
                  height={320}
                  className="my-4 h-64 w-64 object-contain sm:h-72 sm:w-72"
                />
              </Card>

              <Card className="lg:col-span-7">
                <CardBody className="space-y-6 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h1 className="text-3xl font-bold tracking-tight text-content-main">
                        {formatPokemonName(data.pokemon.name)}
                      </h1>
                      <div className="flex flex-wrap items-center gap-2">
                        {data.pokemon.types.map((typeName) => (
                          <Badge key={typeName} tone={getPokemonTypeTone(typeName)}>
                            {POKEMON_TYPE_LABELS[typeName]}
                          </Badge>
                        ))}
                        {isPokemonWeatherBoosted(data.pokemon.types, boostedTypes) ? (
                          <WeatherBoostBadge />
                        ) : null}
                      </div>
                    </div>

                    <FavoriteToggleButton
                      draft={pokemonToCollectibleDraft(data.pokemon)}
                      showLabel
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-control border border-separator bg-surface-elevated p-3">
                      <p className="flex items-center gap-1.5 text-xs text-content-muted">
                        <Ruler className="size-3.5 text-brand-primary" aria-hidden="true" />
                        Altura
                      </p>
                      <p className="mt-1 text-base font-semibold tabular-nums text-content-main">
                        {(data.pokemon.heightDecimetres / 10).toFixed(1)} m
                      </p>
                    </div>
                    <div className="rounded-control border border-separator bg-surface-elevated p-3">
                      <p className="flex items-center gap-1.5 text-xs text-content-muted">
                        <Scale className="size-3.5 text-brand-primary" aria-hidden="true" />
                        Peso
                      </p>
                      <p className="mt-1 text-base font-semibold tabular-nums text-content-main">
                        {(data.pokemon.weightHectograms / 10).toFixed(1)} kg
                      </p>
                    </div>
                    <div className="col-span-2 rounded-control border border-separator bg-surface-elevated p-3 sm:col-span-1">
                      <p className="text-xs text-content-muted">Habilidades</p>
                      <p className="mt-1 text-sm font-semibold text-content-main">
                        {data.pokemon.abilities.length > 0
                          ? data.pokemon.abilities.map(formatPokemonName).join(", ")
                          : "Sin datos"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-lg font-semibold text-content-main">
                      Estadísticas base
                    </h2>
                    <PokemonStatBars
                      stats={data.pokemon.stats}
                      pokemonId={data.pokemon.id}
                    />
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        ) : null}
      </StateBoundary>
    </div>
  );
}
