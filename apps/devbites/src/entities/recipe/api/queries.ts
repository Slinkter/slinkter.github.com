import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { RECIPE_STALE_TIME_MS, shouldRetryQuery } from "@/shared";
import type {
  RecipeDetail,
  RecipeRepository,
  RecipeSummary,
} from "../model/types";
import { recipeRepository } from "./recipeRepository";

/** Claves de TanStack Query; normalizan el texto para no duplicar la caché. */
export const recipeQueryKeys = {
  all: ["recipes"] as const,
  category: (category: string) =>
    ["recipes", "category", category.trim().toLowerCase()] as const,
  search: (query: string) =>
    ["recipes", "search", query.trim().toLowerCase()] as const,
  detail: (id: string) => ["recipes", "detail", id.trim()] as const,
};

/** Consulta recetas filtradas por categoría de TheMealDB (ej. `Dessert`). */
export function useRecipesByCategoryQuery(
  category: string,
  enabled = true,
  repository: RecipeRepository = recipeRepository,
): UseQueryResult<RecipeSummary[]> {
  const cleaned = category.trim() || "Dessert";

  return useQuery<RecipeSummary[]>({
    queryKey: recipeQueryKeys.category(cleaned),
    queryFn: ({ signal }) => repository.getByCategory(cleaned, { signal }),
    enabled,
    staleTime: RECIPE_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}

/** Consulta el catálogo principal de postres (`Dessert`). */
export function useDessertRecipesQuery(
  repository: RecipeRepository = recipeRepository,
): UseQueryResult<RecipeSummary[]> {
  return useRecipesByCategoryQuery("Dessert", true, repository);
}

/** Consulta búsqueda de recetas por nombre (requiere mínimo 2 caracteres). */
export function useRecipeSearchQuery(
  query: string,
  repository: RecipeRepository = recipeRepository,
): UseQueryResult<RecipeSummary[]> {
  const cleaned = query.trim();

  return useQuery<RecipeSummary[]>({
    queryKey: recipeQueryKeys.search(cleaned),
    queryFn: ({ signal }) => repository.searchByName(cleaned, { signal }),
    enabled: cleaned.length >= 2,
    staleTime: RECIPE_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}

/** Consulta el detalle completo de una receta por ID. */
export function useRecipeDetailQuery(
  id: string,
  repository: RecipeRepository = recipeRepository,
): UseQueryResult<RecipeDetail> {
  const cleaned = id.trim();

  return useQuery<RecipeDetail>({
    queryKey: recipeQueryKeys.detail(cleaned),
    queryFn: ({ signal }) => repository.getById(cleaned, { signal }),
    enabled: cleaned.length > 0,
    staleTime: RECIPE_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}
