import { z } from "zod";
import { create } from "zustand";
import { readStorage, writeStorage } from "@portfolio/shared";
import { isValidGithubUsername } from "@/entities/developer";
import type { RecipeSummary } from "@/entities/recipe";

/** Clave de persistencia versionada en `localStorage`. */
export const RECOMMENDATIONS_STORAGE_KEY = "devbites-recommendations-v1";

/** Longitud máxima permitida para la nota de una recomendación. */
export const MAX_RECOMMENDATION_NOTE_LENGTH = 120;

/** Valida el desarrollador activo guardado. */
export const ActiveDeveloperSchema = z.object({
  login: z.string().min(1),
  name: z.string().nullable(),
  avatarUrl: z.string(),
});

/** Valida una receta favorita guardada. */
export const FavoriteRecipeSchema = z.object({
  recipeId: z.string().min(1),
  title: z.string().min(1),
  thumbnail: z.string(),
  category: z.string().min(1),
  savedAt: z.string(),
});

/** Valida una recomendación; limita el largo de la nota. */
export const DeveloperRecommendationSchema = z.object({
  recipeId: z.string().min(1),
  title: z.string().min(1),
  thumbnail: z.string(),
  category: z.string().min(1),
  recommendedBy: z.string().min(1),
  note: z.string().max(MAX_RECOMMENDATION_NOTE_LENGTH),
  createdAt: z.string(),
});

/** Valida lo leído del almacenamiento, que puede estar manipulado u obsoleto. */
export const PersistedRecommendationsSchema = z.object({
  activeDeveloper: ActiveDeveloperSchema.nullable(),
  favorites: z.array(FavoriteRecipeSchema),
  recommendations: z.array(DeveloperRecommendationSchema),
});

/** Desarrollador en cuyo nombre se recomienda. */
export type ActiveDeveloper = z.infer<typeof ActiveDeveloperSchema>;
/** Receta recomendada por un desarrollador. */
export type DeveloperRecommendation = z.infer<
  typeof DeveloperRecommendationSchema
>;
/** Parte del estado que se persiste. */
export type PersistedRecommendationsState = z.infer<
  typeof PersistedRecommendationsSchema
>;

const DEFAULT_PERSISTED_STATE: PersistedRecommendationsState = {
  activeDeveloper: null,
  favorites: [],
  recommendations: [],
};

/** Datos para crear una recomendación. */
export interface AddRecommendationInput {
  recipe: RecipeSummary;
  recommendedBy: string;
  note?: string;
}

/** Resultado de recomendar; `error` explica el rechazo. */
export interface AddRecommendationResult {
  ok: boolean;
  error?: string;
}

/** Estado y acciones de favoritos y recomendaciones. */
export interface RecommendationsStoreState extends PersistedRecommendationsState {
  setActiveDeveloper: (developer: ActiveDeveloper | null) => void;
  toggleFavorite: (recipe: RecipeSummary) => boolean;
  isFavorite: (recipeId: string) => boolean;
  clearFavorites: () => void;
  addRecommendation: (input: AddRecommendationInput) => AddRecommendationResult;
  removeRecommendation: (recommendedBy: string, recipeId: string) => void;
  getRecommendationsForDeveloper: (username: string) => DeveloperRecommendation[];
  hydrateFromStorage: () => void;
  resetStore: () => void;
}

const loadInitialState = (): PersistedRecommendationsState =>
  readStorage(
    RECOMMENDATIONS_STORAGE_KEY,
    PersistedRecommendationsSchema,
    DEFAULT_PERSISTED_STATE,
  );

const persistState = (state: PersistedRecommendationsState): void => {
  writeStorage(RECOMMENDATIONS_STORAGE_KEY, {
    activeDeveloper: state.activeDeveloper,
    favorites: state.favorites,
    recommendations: state.recommendations,
  });
};

/**
 * Store Zustand v5 persistido con `readStorage`/`writeStorage` (`devbites-recommendations-v1`)
 * para favoritos y recomendaciones de postres asociadas a perfiles GitHub.
 */
export const useRecommendationsStore = create<RecommendationsStoreState>(
  (set, get) => ({
    ...loadInitialState(),

    setActiveDeveloper(developer) {
      set((state) => {
        const next: PersistedRecommendationsState = {
          activeDeveloper: developer,
          favorites: state.favorites,
          recommendations: state.recommendations,
        };
        persistState(next);
        return { activeDeveloper: developer };
      });
    },

    toggleFavorite(recipe) {
      let added = false;
      set((state) => {
        const exists = state.favorites.some(
          (item) => item.recipeId === recipe.id,
        );
        const favorites = exists
          ? state.favorites.filter((item) => item.recipeId !== recipe.id)
          : [
              {
                recipeId: recipe.id,
                title: recipe.title,
                thumbnail: recipe.thumbnail,
                category: recipe.category,
                savedAt: new Date().toISOString(),
              },
              ...state.favorites,
            ];
        added = !exists;

        const next: PersistedRecommendationsState = {
          activeDeveloper: state.activeDeveloper,
          favorites,
          recommendations: state.recommendations,
        };
        persistState(next);
        return { favorites };
      });
      return added;
    },

    isFavorite(recipeId) {
      return get().favorites.some((item) => item.recipeId === recipeId);
    },

    clearFavorites() {
      set((state) => {
        const next: PersistedRecommendationsState = {
          activeDeveloper: state.activeDeveloper,
          favorites: [],
          recommendations: state.recommendations,
        };
        persistState(next);
        return { favorites: [] };
      });
    },

    addRecommendation({ recipe, recommendedBy, note = "" }) {
      const cleanedUser = recommendedBy.trim();
      if (!isValidGithubUsername(cleanedUser)) {
        return {
          ok: false,
          error:
            "Ingresa un usuario de GitHub válido para asociar la recomendación.",
        };
      }

      const cleanedNote = note.trim();
      if (cleanedNote.length > MAX_RECOMMENDATION_NOTE_LENGTH) {
        return {
          ok: false,
          error: `La nota no puede superar los ${MAX_RECOMMENDATION_NOTE_LENGTH} caracteres.`,
        };
      }

      const normalizedUser = cleanedUser.toLowerCase();
      const entry: DeveloperRecommendation = {
        recipeId: recipe.id,
        title: recipe.title,
        thumbnail: recipe.thumbnail,
        category: recipe.category,
        recommendedBy: normalizedUser,
        note: cleanedNote,
        createdAt: new Date().toISOString(),
      };

      set((state) => {
        const filtered = state.recommendations.filter(
          (item) =>
            !(
              item.recommendedBy.toLowerCase() === normalizedUser &&
              item.recipeId === recipe.id
            ),
        );
        const recommendations = [entry, ...filtered];
        const next: PersistedRecommendationsState = {
          activeDeveloper: state.activeDeveloper,
          favorites: state.favorites,
          recommendations,
        };
        persistState(next);
        return { recommendations };
      });

      return { ok: true };
    },

    removeRecommendation(recommendedBy, recipeId) {
      const normalizedUser = recommendedBy.trim().toLowerCase();
      set((state) => {
        const recommendations = state.recommendations.filter(
          (item) =>
            !(
              item.recommendedBy.toLowerCase() === normalizedUser &&
              item.recipeId === recipeId
            ),
        );
        const next: PersistedRecommendationsState = {
          activeDeveloper: state.activeDeveloper,
          favorites: state.favorites,
          recommendations,
        };
        persistState(next);
        return { recommendations };
      });
    },

    getRecommendationsForDeveloper(username) {
      const normalized = username.trim().toLowerCase();
      return get().recommendations.filter(
        (item) => item.recommendedBy.toLowerCase() === normalized,
      );
    },

    hydrateFromStorage() {
      const loaded = loadInitialState();
      set(loaded);
    },

    resetStore() {
      persistState(DEFAULT_PERSISTED_STATE);
      set(DEFAULT_PERSISTED_STATE);
    },
  }),
);
