import { useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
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
import {
  CHARACTER_STATUSES,
  CharacterCard,
  getCharacterStatusLabel,
  useCharacterList,
  type CharacterStatus,
} from "@/entities/character";
import {
  characterToCollectibleDraft,
  FavoriteToggleButton,
} from "@/features/collectibles-deck";

type StatusFilter = "all" | CharacterStatus;

function CharacterCatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando personajes del Multiverso"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      <span className="sr-only">Cargando personajes…</span>
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-card border border-separator bg-surface-elevated"
        >
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Widget del catálogo de Rick and Morty con búsqueda por nombre, filtro de estado y paginación.
 */
export function CharacterCatalogWidget() {
  const [nameInput, setNameInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pageState, setPageState] = useState<{ readonly filterKey: string; readonly page: number }>({
    filterKey: "|all",
    page: 1,
  });

  const debouncedName = useDebouncedValue(nameInput.trim(), 250);
  const filterKey = `${debouncedName.toLowerCase()}|${statusFilter}`;
  const currentPage = pageState.filterKey === filterKey ? pageState.page : 1;

  const setCurrentPage = (nextPage: number) => {
    setPageState({ filterKey, page: Math.max(1, nextPage) });
  };

  const { data, isLoading, isError, error, refetch } = useCharacterList({
    page: currentPage,
    name: debouncedName,
    status: statusFilter,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const hasFilters = debouncedName.length > 0 || statusFilter !== "all";

  const handleResetFilters = () => {
    setNameInput("");
    setStatusFilter("all");
    setPageState({ filterKey: "|all", page: 1 });
  };

  const errorMessage = isAppError(error)
    ? error.message
    : "No fue posible cargar los personajes. Intenta nuevamente.";

  return (
    <section aria-label="Catálogo de personajes de Rick and Morty" className="space-y-5">
      <div className="rounded-card border border-separator bg-surface-elevated p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id="character-search"
              type="search"
              label="Buscar personaje por nombre"
              placeholder="Ej. Rick, Morty, Summer..."
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value)}
            />
          </div>

          {hasFilters ? (
            <Button variant="secondary" onClick={handleResetFilters}>
              <X className="size-4" aria-hidden="true" />
              Limpiar filtros
            </Button>
          ) : null}
        </div>

        <div className="mt-4 space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wide text-content-muted">
            Estado vital
          </span>
          <div
            role="group"
            aria-label="Filtrar personajes por estado"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center rounded-control border px-3.5 py-1.5 text-sm font-medium transition-colors",
                statusFilter === "all"
                  ? "border-transparent bg-brand-primary text-brand-on"
                  : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section",
              )}
            >
              Todos
            </button>

            {CHARACTER_STATUSES.map((status) => {
              const isSelected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "inline-flex min-h-10 cursor-pointer items-center rounded-control border px-3.5 py-1.5 text-sm font-medium transition-colors",
                    isSelected
                      ? "border-transparent bg-brand-primary text-brand-on"
                      : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section",
                  )}
                >
                  {getCharacterStatusLabel(status)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <StateBoundary
        isLoading={isLoading}
        isError={isError}
        isEmpty={items.length === 0}
        loadingFallback={<CharacterCatalogSkeleton />}
        errorFallback={
          <ErrorState
            title="No se pudo cargar el Multiverso"
            message={errorMessage}
            onRetry={() => void refetch()}
          />
        }
        emptyFallback={
          <EmptyState
            icon={<Search className="size-6" />}
            title="Sin personajes coincidentes"
            description="Ningún habitante del multiverso coincide con tu búsqueda y filtro de estado."
            action={
              <Button variant="primary" onClick={handleResetFilters}>
                Limpiar filtros
              </Button>
            }
          />
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-content-muted">
            <p className="tabular-nums">
              Mostrando <strong className="text-content-main">{items.length}</strong> de{" "}
              <strong className="text-content-main">{total}</strong> personajes
            </p>
            {totalPages > 0 ? (
              <p className="tabular-nums">
                Página <strong className="text-content-main">{currentPage}</strong> de{" "}
                <strong className="text-content-main">{totalPages}</strong>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                actionSlot={
                  <FavoriteToggleButton
                    draft={characterToCollectibleDraft(character)}
                  />
                }
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Paginación de personajes"
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-separator bg-surface-elevated px-4 py-3"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={!data?.hasPrev}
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
                disabled={!data?.hasNext}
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
