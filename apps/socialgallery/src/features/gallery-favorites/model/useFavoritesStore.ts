import { create } from "zustand";
import { readStorage, writeStorage } from "@portfolio/shared";
import {
  FavoriteItemListSchema,
  type FavoriteItem,
} from "@/entities/photo";
import { FAVORITES_STORAGE_KEY } from "@/shared";

/** Entrada requerida para agregar un favorito (la fecha `addedAt` se genera automáticamente). */
export type FavoriteItemInput = Omit<FavoriteItem, "addedAt">;

/** Estado y acciones del store de favoritos persistido en `localStorage`. */
export interface FavoritesStoreState {
  items: FavoriteItem[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (item: FavoriteItemInput) => void;
  removeFavorite: (id: string) => void;
  clearFavorites: () => void;
  hydrateFromStorage: () => void;
}

const loadInitialFavorites = (): FavoriteItem[] => {
  if (typeof window === "undefined") {
    return [];
  }
  return readStorage(FAVORITES_STORAGE_KEY, FavoriteItemListSchema, []);
};

const saveFavorites = (items: FavoriteItem[]): void => {
  if (typeof window === "undefined") {
    return;
  }
  writeStorage(FAVORITES_STORAGE_KEY, items);
};

/**
 * Store Zustand v5 para gestionar fotografías y gatos favoritos.
 * Persiste bajo `socialgallery-favs-v1` validando cada lectura con Zod v4.
 */
export const useFavoritesStore = create<FavoritesStoreState>((set, get) => ({
  items: loadInitialFavorites(),

  isFavorite: (id) => get().items.some((entry) => entry.id === id),

  toggleFavorite: (item) => {
    const current = get().items;
    const exists = current.some((entry) => entry.id === item.id);

    const nextItems: FavoriteItem[] = exists
      ? current.filter((entry) => entry.id !== item.id)
      : [
          {
            ...item,
            addedAt: new Date().toISOString(),
          },
          ...current,
        ];

    saveFavorites(nextItems);
    set({ items: nextItems });
  },

  removeFavorite: (id) => {
    const nextItems = get().items.filter((entry) => entry.id !== id);
    saveFavorites(nextItems);
    set({ items: nextItems });
  },

  clearFavorites: () => {
    saveFavorites([]);
    set({ items: [] });
  },

  hydrateFromStorage: () => {
    const restored = loadInitialFavorites();
    set({ items: restored });
  },
}));

/** Selector derivado para obtener la cantidad total de favoritos guardados. */
export const selectFavoritesCount = (state: FavoritesStoreState): number =>
  state.items.length;
