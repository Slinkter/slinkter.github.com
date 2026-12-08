/** Ingrediente normalizado con su medida para la checklist interactiva. */
export interface RecipeIngredient {
  id: string;
  name: string;
  measure: string;
}

/** Resumen de receta utilizado en tarjetas, favoritos y sugerencias por clima. */
export interface RecipeSummary {
  id: string;
  title: string;
  thumbnail: string;
  category: string;
  area?: string;
}

/** Detalle completo de una receta con ingredientes, pasos y enlaces externos validados. */
export interface RecipeDetail extends RecipeSummary {
  instructions: string[];
  ingredients: RecipeIngredient[];
  tags: string[];
  sourceUrl: string | null;
  videoUrl: string | null;
}

/** Opciones de solicitud para el repositorio de recetas. */
export interface RecipeRequestOptions {
  signal?: AbortSignal;
}

/** Contrato intercambiable de acceso a recetas (ADR-0001). */
export interface RecipeRepository {
  getByCategory: (
    category: string,
    options?: RecipeRequestOptions,
  ) => Promise<RecipeSummary[]>;
  getDesserts: (options?: RecipeRequestOptions) => Promise<RecipeSummary[]>;
  searchByName: (
    query: string,
    options?: RecipeRequestOptions,
  ) => Promise<RecipeSummary[]>;
  getById: (id: string, options?: RecipeRequestOptions) => Promise<RecipeDetail>;
}
