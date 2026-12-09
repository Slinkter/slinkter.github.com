import { z } from "zod";
import { isSafeHttpUrl, isSafeImageUrl } from "@portfolio/shared";
import type {
  RecipeDetail,
  RecipeIngredient,
  RecipeSummary,
} from "./types";

const MAX_INGREDIENT_SLOTS = 20;

const optionalString = z.string().nullable().optional();

/** Esquema Zod v4 para un resumen devuelto por `filter.php?c={category}`. */
export const MealDbSummarySchema = z.object({
  idMeal: z.string().min(1),
  strMeal: z.string().min(1),
  strMealThumb: z.string().min(1),
});

/** Esquema Zod v4 para la respuesta de `filter.php`. */
export const MealDbFilterResponseSchema = z.object({
  meals: z.array(MealDbSummarySchema).nullable(),
});

/** Esquema Zod v4 para el detalle devuelto por `lookup.php` o `search.php`. */
export const MealDbDetailSchema = z.object({
  idMeal: z.string().min(1),
  strMeal: z.string().min(1),
  strMealThumb: z.string().min(1),
  strCategory: optionalString,
  strArea: optionalString,
  strInstructions: optionalString,
  strSource: optionalString,
  strYoutube: optionalString,
  strTags: optionalString,
  strIngredient1: optionalString,
  strIngredient2: optionalString,
  strIngredient3: optionalString,
  strIngredient4: optionalString,
  strIngredient5: optionalString,
  strIngredient6: optionalString,
  strIngredient7: optionalString,
  strIngredient8: optionalString,
  strIngredient9: optionalString,
  strIngredient10: optionalString,
  strIngredient11: optionalString,
  strIngredient12: optionalString,
  strIngredient13: optionalString,
  strIngredient14: optionalString,
  strIngredient15: optionalString,
  strIngredient16: optionalString,
  strIngredient17: optionalString,
  strIngredient18: optionalString,
  strIngredient19: optionalString,
  strIngredient20: optionalString,
  strMeasure1: optionalString,
  strMeasure2: optionalString,
  strMeasure3: optionalString,
  strMeasure4: optionalString,
  strMeasure5: optionalString,
  strMeasure6: optionalString,
  strMeasure7: optionalString,
  strMeasure8: optionalString,
  strMeasure9: optionalString,
  strMeasure10: optionalString,
  strMeasure11: optionalString,
  strMeasure12: optionalString,
  strMeasure13: optionalString,
  strMeasure14: optionalString,
  strMeasure15: optionalString,
  strMeasure16: optionalString,
  strMeasure17: optionalString,
  strMeasure18: optionalString,
  strMeasure19: optionalString,
  strMeasure20: optionalString,
});

/** Esquema Zod v4 para la respuesta de `search.php` y `lookup.php`. */
export const MealDbSearchResponseSchema = z.object({
  meals: z.array(MealDbDetailSchema).nullable(),
});

/** Receta detallada tal como la entrega TheMealDB. */
export type MealDbDetailRaw = z.infer<typeof MealDbDetailSchema>;
/** Resumen de receta tal como lo entrega TheMealDB. */
export type MealDbSummaryRaw = z.infer<typeof MealDbSummarySchema>;

const sanitizeSafeUrl = (raw: string | null | undefined): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return isSafeHttpUrl(trimmed) ? trimmed : null;
};

const extractIngredients = (raw: MealDbDetailRaw): RecipeIngredient[] => {
  const record = raw as Record<string, string | null | undefined>;
  const items: RecipeIngredient[] = [];

  for (let index = 1; index <= MAX_INGREDIENT_SLOTS; index += 1) {
    const rawName = record[`strIngredient${index}`];
    const name = typeof rawName === "string" ? rawName.trim() : "";
    if (!name) continue;

    const rawMeasure = record[`strMeasure${index}`];
    const measure = typeof rawMeasure === "string" ? rawMeasure.trim() : "";

    items.push({
      id: `${raw.idMeal}-ing-${index}`,
      name,
      measure: measure || "Al gusto",
    });
  }

  return items;
};

const parseInstructions = (raw: string | null | undefined): string[] => {
  if (!raw) return [];
  return raw
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
};

const parseTags = (raw: string | null | undefined): string[] => {
  if (!raw) return [];
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
};

/** Adapta un elemento resumido de TheMealDB al contrato `RecipeSummary`. */
export function toRecipeSummary(
  raw: MealDbSummaryRaw,
  fallbackCategory = "Dessert",
): RecipeSummary {
  return {
    id: raw.idMeal,
    title: raw.strMeal.trim(),
    thumbnail: isSafeImageUrl(raw.strMealThumb) ? raw.strMealThumb : "",
    category: fallbackCategory,
  };
}

/** Adapta un registro detallado de TheMealDB a `RecipeSummary`. */
export function toRecipeSummaryFromDetail(raw: MealDbDetailRaw): RecipeSummary {
  const area = raw.strArea?.trim();
  return {
    id: raw.idMeal,
    title: raw.strMeal.trim(),
    thumbnail: isSafeImageUrl(raw.strMealThumb) ? raw.strMealThumb : "",
    category: raw.strCategory?.trim() || "Dessert",
    ...(area ? { area } : {}),
  };
}

/** Adapta un registro completo de TheMealDB al contrato `RecipeDetail`. */
export function toRecipeDetail(raw: MealDbDetailRaw): RecipeDetail {
  const summary = toRecipeSummaryFromDetail(raw);

  return {
    ...summary,
    instructions: parseInstructions(raw.strInstructions),
    ingredients: extractIngredients(raw),
    tags: parseTags(raw.strTags),
    sourceUrl: sanitizeSafeUrl(raw.strSource),
    videoUrl: sanitizeSafeUrl(raw.strYoutube),
  };
}
