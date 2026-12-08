import { beforeEach, describe, expect, it } from "vitest";
import { FAVORITES_STORAGE_KEY } from "@/shared";
import {
  selectFavoritesCount,
  useFavoritesStore,
  type FavoriteItemInput,
} from "./model/useFavoritesStore";

const SAMPLE_PHOTO_FAV: FavoriteItemInput = {
  id: "picsum:10",
  source: "picsum",
  title: "Foto #10",
  subtitle: "Autor: Fotógrafo 1",
  imageUrl: "https://picsum.photos/id/10/960/540",
  thumbnailUrl: "https://picsum.photos/id/10/160/90",
  externalUrl: "https://unsplash.com/photos/mock-1",
};

const SAMPLE_CAT_FAV: FavoriteItemInput = {
  id: "cat:cat-1",
  source: "cat",
  title: "Gato #1",
  subtitle: "ID cat-1 · 800×600",
  imageUrl: "https://cdn2.thecatapi.com/images/cat-1.jpg",
  thumbnailUrl: "https://cdn2.thecatapi.com/images/cat-1.jpg",
  externalUrl: "https://cdn2.thecatapi.com/images/cat-1.jpg",
};

describe("features/gallery-favorites — store Zustand persistido", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFavoritesStore.getState().clearFavorites();
  });

  it("agrega, elimina y persiste favoritos en localStorage bajo socialgallery-favs-v1", () => {
    const store = useFavoritesStore.getState();
    expect(selectFavoritesCount(store)).toBe(0);

    store.toggleFavorite(SAMPLE_PHOTO_FAV);
    store.toggleFavorite(SAMPLE_CAT_FAV);

    const updated = useFavoritesStore.getState();
    expect(selectFavoritesCount(updated)).toBe(2);
    expect(updated.items[0]?.id).toBe("cat:cat-1");
    expect(updated.isFavorite("picsum:10")).toBe(true);

    const rawPersisted = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    expect(rawPersisted).not.toBeNull();
    expect(rawPersisted).toContain("picsum:10");

    // Toggle sobre elemento existente lo remueve
    updated.toggleFavorite(SAMPLE_PHOTO_FAV);
    expect(useFavoritesStore.getState().isFavorite("picsum:10")).toBe(false);
    expect(selectFavoritesCount(useFavoritesStore.getState())).toBe(1);

    // removeFavorite remueve por ID
    useFavoritesStore.getState().removeFavorite("cat:cat-1");
    expect(selectFavoritesCount(useFavoritesStore.getState())).toBe(0);
  });

  it("rehidrata correctamente favoritos válidos tras recarga simulada", () => {
    useFavoritesStore.getState().toggleFavorite(SAMPLE_CAT_FAV);
    useFavoritesStore.setState({ items: [] });
    expect(useFavoritesStore.getState().items).toHaveLength(0);

    useFavoritesStore.getState().hydrateFromStorage();
    expect(useFavoritesStore.getState().items).toHaveLength(1);
    expect(useFavoritesStore.getState().items[0]?.id).toBe("cat:cat-1");
  });

  it("descarta JSON corrupto o esquema inválido sin lanzar excepciones", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, "{json-corrupto");
    useFavoritesStore.getState().hydrateFromStorage();
    expect(useFavoritesStore.getState().items).toEqual([]);

    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([{ id: "broken", source: "unknown" }]),
    );
    useFavoritesStore.getState().hydrateFromStorage();
    expect(useFavoritesStore.getState().items).toEqual([]);
  });
});
