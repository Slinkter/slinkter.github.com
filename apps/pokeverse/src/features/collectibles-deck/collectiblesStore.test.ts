import { describe, expect, it } from "vitest";
import { createCollectiblesStore } from "./model/collectiblesStore";
import {
  characterToCollectibleDraft,
  pokemonToCollectibleDraft,
  toCollectibleKey,
} from "./model/types";

describe("features/collectibles-deck — Store Zustand v5 con clave compuesta sin colisiones", () => {
  const pikachuDraft = pokemonToCollectibleDraft({
    id: 25,
    name: "pikachu",
    spriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    types: ["electric"],
  });

  const armothyDraft = characterToCollectibleDraft({
    id: 25,
    name: "Armothy",
    status: "Dead",
    species: "unknown",
    imageUrl: "https://rickandmortyapi.com/api/character/avatar/25.jpeg",
    locationName: "Post-Apocalyptic Earth",
  });

  it("almacena Pokémon #25 y Personaje #25 simultáneamente sin colisión de IDs", () => {
    const store = createCollectiblesStore({ storageKey: "test-deck-collision" });

    store.getState().toggleCollectible(pikachuDraft);
    store.getState().toggleCollectible(armothyDraft);

    const { items, isCollected } = store.getState();
    expect(items).toHaveLength(2);
    expect(isCollected("pokemon", 25)).toBe(true);
    expect(isCollected("character", 25)).toBe(true);
    expect(items.map((item) => item.key)).toContain("pokemon:25");
    expect(items.map((item) => item.key)).toContain("character:25");

    // Quitar uno no afecta al otro del distinto universo
    store.getState().toggleCollectible(pikachuDraft);
    expect(store.getState().isCollected("pokemon", 25)).toBe(false);
    expect(store.getState().isCollected("character", 25)).toBe(true);
    expect(store.getState().items).toHaveLength(1);
  });

  it("persiste y rehidrata usando readStorage/writeStorage y limpia por universo o por clave", () => {
    const storageKey = "test-deck-persist";
    const storeA = createCollectiblesStore({ storageKey });

    storeA.getState().toggleCollectible(pikachuDraft);
    storeA.getState().toggleCollectible(armothyDraft);

    // Nueva instancia hidratada desde localStorage conserva ambos
    const storeB = createCollectiblesStore({ storageKey });
    expect(storeB.getState().items).toHaveLength(2);

    storeB.getState().clearByUniverse("pokemon");
    expect(storeB.getState().items).toHaveLength(1);
    expect(storeB.getState().isCollected("character", 25)).toBe(true);

    storeB.getState().removeCollectible(toCollectibleKey("character", 25));
    expect(storeB.getState().items).toHaveLength(0);

    storeB.getState().toggleCollectible(pikachuDraft);
    storeB.getState().clearAll();
    expect(storeB.getState().items).toHaveLength(0);
  });

  it("recupera de forma segura ante localStorage corrupto o entradas manipuladas", () => {
    const storageKey = "test-deck-corrupt";
    window.localStorage.setItem(storageKey, "{not-valid-json");

    const store = createCollectiblesStore({ storageKey });
    expect(store.getState().items).toEqual([]);

    // Mezcla de entrada válida y entrada corrupta con clave inconsistente
    window.localStorage.setItem(
      storageKey,
      JSON.stringify([
        {
          key: "pokemon:25",
          id: 25,
          universe: "pokemon",
          name: "Pikachu",
          imageUrl: "https://example.com/pikachu.png",
          subtitle: "Pokédex #025",
          badges: ["Eléctrico"],
          addedAt: "2026-12-07T00:00:00.000Z",
        },
        {
          key: "character:999",
          id: 25,
          universe: "pokemon",
          name: "Corrupto",
          imageUrl: "javascript:alert(1)",
          subtitle: "",
          badges: [],
          addedAt: "2026-12-07T00:00:00.000Z",
        },
      ]),
    );

    store.getState().hydrate();
    expect(store.getState().items).toHaveLength(1);
    expect(store.getState().items[0]?.key).toBe("pokemon:25");
  });
});
