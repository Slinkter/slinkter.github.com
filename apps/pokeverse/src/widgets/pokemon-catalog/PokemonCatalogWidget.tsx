import { useState } from "react";
import { ChevronLeft, ChevronRight, Search, Sparkles, WifiOff, X } from "lucide-react";
import { cn, isAppError } from "@portfolio/shared";
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import { useDebouncedValue } from "@portfolio/ui";
import { POKEMON_PAGE_SIZE } from "@/shared";
import {
  POKEMON_TYPE_LABELS,
  POKEMON_TYPES,
  PokemonCard,
  usePokemonList,
  type PokemonTypeName,
} from "@/entities/pokemon";
import {
  isPokemonWeatherBoosted,
  WeatherBoostBadge,
} from "@/features/weather-boost";
import {
  FavoriteToggleButton,
  pokemonToCollectibleDraft,
} from "@/features/collectibles-deck";

/** Props de `PokemonCatalogWidget`. */
export interface PokemonCatalogWidgetProps {
  readonly activeTypes: readonly PokemonTypeName[];
  readonly boostedTypes: readonly PokemonTypeName[];
  readonly onSelectSingleType: (type: PokemonTypeName | null) => void;
  readonly onClearTypes: () => void;
}

function PokemonCatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando catálogo Pokémon"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      <span className="sr-only">Cargando Pokémon…</span>
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-card border border-separator bg-surface-elevated"
        >
          <Skeleton className="aspect-4/3 w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Widget interactivo del catálogo Pokémon con búsqueda, filtro por tipo (incluyendo tipos potenciados),
 * paginación accesible y respaldo offline transparente.
 */
export function PokemonCatalogWidget({
  activeTypes,
  boostedTypes,
  onSelectSingleType,
  onClearTypes,
}: PokemonCatalogWidgetProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [pageState, setPageState] = useState<{ readonly filterKey: string; readonly page: number }>({
    filterKey: "",
    page: 1,
  });

  const debouncedSearch = useDebouncedValue(searchTerm.trim(), 250);
  const filterKey = `${debouncedSearch.toLowerCase()}|${activeTypes.join(",")}`;
  const currentPage = pageState.filterKey === filterKey ? pageState.page : 1;
  const offset = (currentPage - 1) * POKEMON_PAGE_SIZE;

  const setCurrentPage = (nextPage: number) => {
    setPageState({ filterKey, page: Math.max(1, nextPage) });
  };

  const { data, isLoading, isError, error, refetch } = usePokemonList({
    limit: POKEMON_PAGE_SIZE,
    offset,
    search: debouncedSearch,
    types: activeTypes,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / POKEMON_PAGE_SIZE));
  const hasFilters = debouncedSearch.length > 0 || activeTypes.length > 0;

  const handleResetAll = () => {
    setSearchTerm("");
    onClearTypes();
    setPageState({ filterKey: "|", page: 1 });
  };

  const errorMessage = isAppError(error)
    ? error.message
    : "Ocurrió un problema al cargar el catálogo. Intenta nuevamente.";

  return (
    <section aria-label="Catálogo Pokémon" className="space-y-5">
      <div className="rounded-card border border-separator bg-surface-elevated p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="relative flex-1">
            <Input
              id="pokemon-search"
              type="search"
              label="Buscar Pokémon por nombre o número"
              placeholder="Ej. pikachu, bulbasaur o 25"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          {hasFilters ? (
            <Button variant="secondary" onClick={handleResetAll}>
              <X className="size-4" aria-hidden="true" />
              Limpiar filtros
            </Button>
          ) : null}
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-content-muted">
              Filtrar por tipo
            </span>
            {activeTypes.length > 0 ? (
              <span className="text-xs font-medium text-brand-primary">
                Activos:{" "}
                {activeTypes.map((typeName) => POKEMON_TYPE_LABELS[typeName]).join(", ")}
              </span>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="Selector de tipos Pokémon"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              aria-pressed={activeTypes.length === 0}
              onClick={() => onSelectSingleType(null)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center rounded-control border px-3 py-1 text-xs font-medium transition-colors",
                activeTypes.length === 0
                  ? "border-transparent bg-brand-primary text-brand-on"
                  : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section",
              )}
            >
              Todos
            </button>

            {POKEMON_TYPES.map((typeName) => {
              const isSelected = activeTypes.includes(typeName);
              const isBoosted = boostedTypes.includes(typeName);
              return (
                <button
                  key={typeName}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectSingleType(isSelected && activeTypes.length === 1 ? null : typeName)}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-control border px-3 py-1 text-xs font-medium transition-colors",
                    isSelected
                      ? "border-transparent bg-brand-primary text-brand-on"
                      : isBoosted
                        ? "border-brand-primary bg-surface-elevated text-content-main hover:bg-surface-section"
                        : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section",
                  )}
                >
                  {isBoosted ? (
                    <Sparkles className="size-3 text-brand-primary" aria-hidden="true" />
                  ) : null}
                  <span>{POKEMON_TYPE_LABELS[typeName]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {data?.source === "seed" ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-card border border-separator bg-surface-elevated px-4 py-3 text-sm text-content-main"
        >
          <WifiOff className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            Modo respaldo offline activo: mostrando datos locales de Gen 1 de la demo.
          </span>
        </div>
      ) : null}

      <StateBoundary
        isLoading={isLoading}
        isError={isError}
        isEmpty={items.length === 0}
        loadingFallback={<PokemonCatalogSkeleton />}
        errorFallback={
          <ErrorState
            title="No se pudo cargar la Pokédex"
            message={errorMessage}
            onRetry={() => void refetch()}
          />
        }
        emptyFallback={
          <EmptyState
            icon={<Search className="size-6" />}
            title="No se encontraron Pokémon"
            description="No hay coincidencias para tu búsqueda o combinación de filtros actual."
            action={
              <Button variant="primary" onClick={handleResetAll}>
                Limpiar búsqueda y filtros
              </Button>
            }
          />
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-content-muted">
            <p className="tabular-nums">
              Mostrando <strong className="text-content-main">{items.length}</strong> de{" "}
              <strong className="text-content-main">{total}</strong> Pokémon
            </p>
            <p className="tabular-nums">
              Página <strong className="text-content-main">{currentPage}</strong> de{" "}
              <strong className="text-content-main">{totalPages}</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((pokemon) => {
              const boosted = isPokemonWeatherBoosted(pokemon.types, boostedTypes);
              return (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  boostBadge={boosted ? <WeatherBoostBadge /> : undefined}
                  actionSlot={
                    <FavoriteToggleButton draft={pokemonToCollectibleDraft(pokemon)} />
                  }
                />
              );
            })}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Paginación de Pokémon"
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-separator bg-surface-elevated px-4 py-3"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Anterior
              </Button>

              <span className="text-sm font-medium tabular-nums text-content-muted">
                Página {currentPage} de {totalPages}
              </span>

              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Siguiente
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </nav>
          ) : null}
        </div>
      </StateBoundary>
    </section>
  );
}
