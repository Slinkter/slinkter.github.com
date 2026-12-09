import { useEffect, useId, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, UtensilsCrossed, X } from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  RecipeCard,
  useRecipesByCategoryQuery,
  useRecipeSearchQuery,
} from "@/entities/recipe";
import {
  FavoriteToggleButton,
  RecommendRecipeControl,
} from "@/features/recommendations";
import { useDebouncedValue } from "@portfolio/ui";
import { SEARCH_DEBOUNCE_MS } from "@/shared";

interface QuickChip {
  id: string;
  label: string;
  mode: "category" | "search";
  value: string;
}

const QUICK_CHIPS: readonly QuickChip[] = [
  { id: "Dessert", label: "Dessert", mode: "category", value: "Dessert" },
  { id: "Cake", label: "Cake", mode: "search", value: "Cake" },
  { id: "Chocolate", label: "Chocolate", mode: "search", value: "Chocolate" },
  { id: "Pie", label: "Pie", mode: "search", value: "Pie" },
  { id: "Tart", label: "Tart", mode: "search", value: "Tart" },
  { id: "Ice Cream", label: "Ice Cream", mode: "search", value: "Ice Cream" },
];

const PAGE_SIZE = 12;

/** Props de `RecipeExplorerWidget`. */
export interface RecipeExplorerWidgetProps {
  /** Término inicial opcional (además de `?q=` en la URL). */
  initialQuery?: string;
}

/** Explorador de postres y recetas con búsqueda debounce, chips de categorías rápidas y grid responsive. */
export function RecipeExplorerWidget({
  initialQuery: initialQueryProp,
}: RecipeExplorerWidgetProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = initialQueryProp ?? searchParams.get("q") ?? "";
  const initialChip = searchParams.get("category") ?? "Dessert";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeChipId, setActiveChipId] = useState(
    QUICK_CHIPS.some((chip) => chip.id === initialChip)
      ? initialChip
      : "Dessert",
  );
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const searchInputId = useId();

  const debouncedQuery = useDebouncedValue(
    searchInput.trim(),
    SEARCH_DEBOUNCE_MS,
  );

  useEffect(() => {
    const nextParams = new URLSearchParams(searchParams);
    if (debouncedQuery.length >= 2) {
      nextParams.set("q", debouncedQuery);
      nextParams.delete("category");
    } else {
      nextParams.delete("q");
      if (activeChipId && activeChipId !== "Dessert") {
        nextParams.set("category", activeChipId);
      } else {
        nextParams.delete("category");
      }
    }

    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [activeChipId, debouncedQuery, searchParams, setSearchParams]);

  const activeChip =
    QUICK_CHIPS.find((chip) => chip.id === activeChipId) ?? QUICK_CHIPS[0]!;

  const isCustomSearch = debouncedQuery.length >= 2;
  const effectiveSearchTerm = isCustomSearch
    ? debouncedQuery
    : activeChip.mode === "search"
      ? activeChip.value
      : "";

  const shouldUseCategory = effectiveSearchTerm.length < 2;

  const categoryQuery = useRecipesByCategoryQuery(
    activeChip.mode === "category" ? activeChip.value : "Dessert",
    shouldUseCategory,
  );
  const searchQuery = useRecipeSearchQuery(effectiveSearchTerm);

  const activeQuery = shouldUseCategory ? categoryQuery : searchQuery;
  const recipes = activeQuery.data ?? [];

  const handleSelectChip = (chip: QuickChip) => {
    setActiveChipId(chip.id);
    setSearchInput("");
  };

  const handleResetToDesserts = () => {
    setSearchInput("");
    setActiveChipId("Dessert");
  };

  return (
    <section
      id="recipe-explorer"
      aria-labelledby="recipe-explorer-heading"
      className="space-y-5"
    >
      <div className="space-y-1">
        <h2
          id="recipe-explorer-heading"
          className="font-display text-xl font-bold text-content-main sm:text-2xl"
        >
          Explorador de postres y recetas
        </h2>
        <p className="text-sm text-content-muted">
          Catálogo demo de recetas con foco en postres. Guarda tus favoritos o
          recomiéndalos al perfil de GitHub activo.
        </p>
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div className="relative">
            <Input
              id={searchInputId}
              type="search"
              label="Buscar postre o receta por nombre"
              placeholder="Ej. chocolate, cheesecake, brownie, tart…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              hint="Escribe al menos 2 caracteres para filtrar el catálogo o elige una categoría rápida."
            />
            {searchInput.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Limpiar búsqueda de recetas"
                className="absolute top-[2.15rem] right-2.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-control text-content-muted transition-colors hover:bg-surface-elevated hover:text-content-main"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Categorías rápidas"
            className="flex flex-wrap items-center gap-2"
          >
            {QUICK_CHIPS.map((chip) => {
              const isPressed = !isCustomSearch && activeChipId === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={isPressed}
                  onClick={() => handleSelectChip(chip)}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isPressed
                      ? "border-transparent bg-brand-primary text-brand-on"
                      : "border-separator bg-surface-elevated text-content-main hover:bg-surface-section"
                  }`}
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </CardBody>
      </Card>

      <div aria-live="polite" className="text-sm text-content-muted">
        {!activeQuery.isLoading && !activeQuery.isError && (
          <span>
            Mostrando <strong className="text-content-main">{recipes.length}</strong>{" "}
            {recipes.length === 1 ? "receta" : "recetas"}
            {isCustomSearch
              ? ` para “${debouncedQuery}”`
              : ` en ${activeChip.label}`}
            .
          </span>
        )}
      </div>

      <StateBoundary
        isLoading={activeQuery.isLoading}
        isError={activeQuery.isError}
        isEmpty={recipes.length === 0}
        loadingFallback={
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="overflow-hidden">
                <Skeleton className="aspect-video w-full rounded-none" />
                <CardBody className="space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-9 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        }
        errorFallback={
          <ErrorState
            title="No se pudieron cargar las recetas"
            message={
              activeQuery.error instanceof Error
                ? activeQuery.error.message
                : "Hubo un problema al cargar las recetas."
            }
            onRetry={() => void activeQuery.refetch()}
          />
        }
        emptyFallback={
          <EmptyState
            icon={<UtensilsCrossed className="size-6" />}
            title="No encontramos recetas con ese filtro"
            description="Prueba con otro término de búsqueda o vuelve al catálogo principal de postres."
            action={
              <Button variant="primary" size="sm" onClick={handleResetToDesserts}>
                Explorar postres
              </Button>
            }
          />
        }
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.slice(0, visibleLimit).map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              actions={
                <>
                  <FavoriteToggleButton recipe={recipe} />
                  <RecommendRecipeControl recipe={recipe} />
                </>
              }
            />
          ))}
        </div>
        {recipes.length > visibleLimit && (
          <div className="flex justify-center pt-2">
            <Button
              variant="secondary"
              onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
            >
              Ver más recetas ({recipes.length - visibleLimit} restantes)
            </Button>
          </div>
        )}
      </StateBoundary>
    </section>
  );
}
