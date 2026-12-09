import { create } from "zustand";
import { readStorage, writeStorage } from "@portfolio/shared";
import { COLLECTIBLES_STORAGE_KEY } from "@/shared";
import {
  collectibleListSchema,
  toCollectibleKey,
  type CollectibleDraft,
  type CollectibleItem,
  type CollectibleKey,
  type CollectibleUniverse,
} from "./types";

/** Colección guardada y sus acciones. */
export interface CollectiblesState {
  readonly items: readonly CollectibleItem[];
  toggleCollectible: (draft: CollectibleDraft) => void;
  removeCollectible: (key: CollectibleKey) => void;
  clearByUniverse: (universe: CollectibleUniverse) => void;
  clearAll: () => void;
  isCollected: (universe: CollectibleUniverse, id: number) => boolean;
  hydrate: () => void;
}

/** Opciones del store; la clave se cambia en pruebas. */
export interface CollectiblesStoreOptions {
  readonly storageKey?: string;
}

/**
 * Crea una store Zustand v5 persistida con `readStorage`/`writeStorage` y validación Zod v4.
 * Utiliza claves compuestas `${universe}:${id}` para garantizar cero colisiones entre universos.
 */
export function createCollectiblesStore(options: CollectiblesStoreOptions = {}) {
  const storageKey = options.storageKey ?? COLLECTIBLES_STORAGE_KEY;

  const loadItems = (): readonly CollectibleItem[] =>
    readStorage(storageKey, collectibleListSchema, []);

  const persistItems = (items: readonly CollectibleItem[]): void => {
    writeStorage(storageKey, items);
  };

  return create<CollectiblesState>((set, get) => ({
    items: loadItems(),

    toggleCollectible(draft) {
      const key = toCollectibleKey(draft.universe, draft.id);
      const current = get().items;
      const exists = current.some((item) => item.key === key);

      const next: readonly CollectibleItem[] = exists
        ? current.filter((item) => item.key !== key)
        : [
            {
              ...draft,
              key,
              addedAt: new Date().toISOString(),
            },
            ...current,
          ];

      persistItems(next);
      set({ items: next });
    },

    removeCollectible(key) {
      const next = get().items.filter((item) => item.key !== key);
      persistItems(next);
      set({ items: next });
    },

    clearByUniverse(universe) {
      const next = get().items.filter((item) => item.universe !== universe);
      persistItems(next);
      set({ items: next });
    },

    clearAll() {
      persistItems([]);
      set({ items: [] });
    },

    isCollected(universe, id) {
      const key = toCollectibleKey(universe, id);
      return get().items.some((item) => item.key === key);
    },

    hydrate() {
      set({ items: loadItems() });
    },
  }));
}

/** Store compartido de la colección. */
export const useCollectiblesStore = createCollectiblesStore();
