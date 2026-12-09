import {
  AppError,
  createHttpClient,
  type HttpClient,
} from "@portfolio/shared";
import { THEMEALDB_API_BASE_URL } from "@/shared";
import {
  MealDbFilterResponseSchema,
  MealDbSearchResponseSchema,
  toRecipeDetail,
  toRecipeSummary,
  toRecipeSummaryFromDetail,
} from "../model/schema";
import type { RecipeRepository } from "../model/types";

/** Dependencias del repositorio, inyectables para pruebas. */
export interface CreateRecipeRepositoryOptions {
  httpClient?: HttpClient;
}

/** Implementación de `RecipeRepository` conectada a TheMealDB API (HTTPS sin API key). */
export function createRecipeRepository({
  httpClient = createHttpClient({ baseUrl: THEMEALDB_API_BASE_URL }),
}: CreateRecipeRepositoryOptions = {}): RecipeRepository {
  return {
    async getByCategory(category, options) {
      const cleaned = category.trim() || "Dessert";
      const raw = await httpClient.get(
        `/filter.php?c=${encodeURIComponent(cleaned)}`,
        { signal: options?.signal },
      );

      const parsed = MealDbFilterResponseSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "La respuesta del catálogo de recetas no cumple el esquema esperado.",
        );
      }

      if (!parsed.data.meals) {
        return [];
      }

      return parsed.data.meals.map((meal) => toRecipeSummary(meal, cleaned));
    },

    async getDesserts(options) {
      return this.getByCategory("Dessert", options);
    },

    async searchByName(query, options) {
      const cleaned = query.trim();
      if (cleaned.length < 2) {
        return [];
      }

      const raw = await httpClient.get(
        `/search.php?s=${encodeURIComponent(cleaned)}`,
        { signal: options?.signal },
      );

      const parsed = MealDbSearchResponseSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "Los resultados de búsqueda de recetas no cumplen el esquema esperado.",
        );
      }

      if (!parsed.data.meals) {
        return [];
      }

      return parsed.data.meals.map(toRecipeSummaryFromDetail);
    },

    async getById(id, options) {
      const cleaned = id.trim();
      if (!cleaned) {
        throw new AppError("validation", "El identificador de receta es obligatorio.");
      }

      const raw = await httpClient.get(
        `/lookup.php?i=${encodeURIComponent(cleaned)}`,
        { signal: options?.signal },
      );

      const parsed = MealDbSearchResponseSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "El detalle de la receta no cumple el esquema esperado.",
        );
      }

      const first = parsed.data.meals?.[0];
      if (!first) {
        throw new AppError(
          "notFound",
          `No se encontró la receta con identificador ${cleaned}.`,
          404,
        );
      }

      return toRecipeDetail(first);
    },
  };
}

/** Instancia por defecto del repositorio de recetas TheMealDB. */
export const recipeRepository = createRecipeRepository();
