import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { AppError } from "@portfolio/shared";
import { POKEAPI_BASE_URL } from "@/shared";
import { buildPokemonDto, MOCK_POKEMON_FIXTURES } from "../../test/handlers";
import { server } from "../../test/setup";
import { createPokemonRepository } from "./api/pokemonRepository";
import { findSeedPokemon, getSeedPokemonPage, POKEMON_SEED } from "./model/seed";
import {
  formatPokemonId,
  formatPokemonName,
  getPokemonTypeTone,
  isPokemonTypeName,
} from "./model/types";

describe("entities/pokemon — Caché LRU real y fallback a seed solo en error", () => {
  it("promueve entradas en lectura (LRU real O(1)) y expulsa la menos recientemente usada", async () => {
    const requestCounts = new Map<string, number>();

    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, ({ params }) => {
        const key = String(params.idOrName ?? "").toLowerCase();
        requestCounts.set(key, (requestCounts.get(key) ?? 0) + 1);
        const match = MOCK_POKEMON_FIXTURES.find(
          (fixture) => fixture.name === key || String(fixture.id) === key,
        );
        if (!match) return HttpResponse.json({ detail: "Not found" }, { status: 404 });
        return HttpResponse.json(buildPokemonDto(match));
      }),
    );

    const repo = createPokemonRepository({ maxCacheSize: 2 });

    // 1. Insertar A (bulbasaur) y B (charmander) -> caché llena [A, B]
    const firstA = await repo.getPokemonByIdOrName("bulbasaur");
    expect(firstA.source).toBe("api");
    expect(repo.getCacheSize()).toBe(1);

    const firstB = await repo.getPokemonByIdOrName("charmander");
    expect(firstB.source).toBe("api");
    expect(repo.getCacheSize()).toBe(2);

    // 2. Leer A (hit en caché) -> promueve A a MRU => orden [B, A]
    const cachedA = await repo.getPokemonByIdOrName("bulbasaur");
    expect(cachedA.source).toBe("cache");
    expect(requestCounts.get("bulbasaur")).toBe(1);

    // 3. Insertar C (squirtle) -> expulsa B (el verdadero LRU), mantiene A y C
    const firstC = await repo.getPokemonByIdOrName("squirtle");
    expect(firstC.source).toBe("api");
    expect(repo.getCacheSize()).toBe(2);

    // 4. A sigue en caché (0 peticiones adicionales) tanto por nombre como por ID
    const stillCachedA = await repo.getPokemonByIdOrName(1);
    expect(stillCachedA.source).toBe("cache");
    expect(requestCounts.get("bulbasaur")).toBe(1);
    expect(requestCounts.get("1")).toBeUndefined();

    // 5. B fue expulsado -> requiere nueva petición HTTP
    const refetchedB = await repo.getPokemonByIdOrName("charmander");
    expect(refetchedB.source).toBe("api");
    expect(requestCounts.get("charmander")).toBe(2);
  });

  it("nunca sobrescribe stats reales de PokéAPI con la semilla Gen 1 en el camino feliz", async () => {
    const bulbasaurFixture = MOCK_POKEMON_FIXTURES[0];
    expect(bulbasaurFixture).toBeDefined();

    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, () =>
        HttpResponse.json(
          buildPokemonDto({
            ...bulbasaurFixture!,
            hp: 99,
            attack: 120,
          }),
        ),
      ),
    );

    const repo = createPokemonRepository();
    const result = await repo.getPokemonByIdOrName("bulbasaur");

    expect(result.source).toBe("api");
    expect(result.pokemon.stats.find((s) => s.name === "hp")?.baseStat).toBe(99);
    expect(result.pokemon.stats.find((s) => s.name === "attack")?.baseStat).toBe(120);
  });

  it("usa la semilla Gen 1 exclusivamente en el catch de error de red/5xx sin contaminar la caché LRU", async () => {
    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, () =>
        HttpResponse.json({ message: "Upstream error" }, { status: 503 }),
      ),
    );

    const repo = createPokemonRepository();
    const fallback = await repo.getPokemonByIdOrName("pikachu");

    expect(fallback.source).toBe("seed");
    expect(fallback.pokemon.id).toBe(25);
    expect(fallback.pokemon.stats).toHaveLength(6);
    expect(fallback.pokemon.stats.find((s) => s.name === "speed")?.baseStat).toBe(90);
    // La semilla nunca contamina la caché LRU
    expect(repo.getCacheSize()).toBe(0);

    // Si el Pokémon no existe en la semilla, relanza el error
    await expect(repo.getPokemonByIdOrName("lucario")).rejects.toBeInstanceOf(AppError);
  });

  it("lanza AppError de validación ante payload corrupto de PokéAPI sin enmascararlo con seed", async () => {
    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, () =>
        HttpResponse.json({ id: "corrupto", name: 123 }),
      ),
    );

    const repo = createPokemonRepository();

    await expect(repo.getPokemonByIdOrName("pikachu")).rejects.toMatchObject({
      name: "AppError",
      code: "validation",
    });
  });

  it("soporta listado paginado, búsqueda directa (y 404 -> vacío), filtro por tipos y fallback offline", async () => {
    const repo = createPokemonRepository();

    const listPage = await repo.getPokemonList({ limit: 3, offset: 0 });
    expect(listPage.source).toBe("api");
    expect(listPage.items).toHaveLength(3);
    expect(listPage.total).toBe(MOCK_POKEMON_FIXTURES.length);

    // Segunda consulta de la misma página lee detalles desde caché LRU
    const cachedPage = await repo.getPokemonList({ limit: 3, offset: 0 });
    expect(cachedPage.source).toBe("cache");

    // Búsqueda exitosa por nombre
    const found = await repo.getPokemonList({ limit: 12, offset: 0, search: "pikachu" });
    expect(found.items).toHaveLength(1);
    expect(found.items[0]?.id).toBe(25);

    // Búsqueda con tipo incompatible retorna vacío sin error
    const mismatch = await repo.getPokemonList({
      limit: 12,
      offset: 0,
      search: "pikachu",
      types: ["fire"],
    });
    expect(mismatch.items).toHaveLength(0);

    // Búsqueda inexistente (404) retorna lista vacía limpia
    const missing = await repo.getPokemonList({
      limit: 12,
      offset: 0,
      search: "missingno-xyz",
    });
    expect(missing.items).toEqual([]);
    expect(missing.total).toBe(0);

    // Filtro por tipos múltiples (potenciados por clima)
    const multiType = await repo.getPokemonList({
      limit: 12,
      offset: 0,
      types: ["fire", "grass"],
    });
    expect(multiType.items.map((p) => p.name)).toEqual(["charmander", "bulbasaur"]);

    // Fallback offline para listado y tipos cuando PokéAPI cae
    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon`, () => HttpResponse.error()),
      http.get(`${POKEAPI_BASE_URL}/type/:typeName`, () => HttpResponse.error()),
    );

    const offlineList = await repo.getPokemonList({ limit: 4, offset: 0 });
    expect(offlineList.source).toBe("seed");
    expect(offlineList.items).toHaveLength(4);
    expect(offlineList.total).toBe(POKEMON_SEED.length);

    const offlineType = await repo.getPokemonList({
      limit: 12,
      offset: 0,
      types: ["water"],
    });
    expect(offlineType.source).toBe("seed");
    expect(offlineType.items.every((item) => item.types.includes("water"))).toBe(true);
  });

  it("expone utilidades puras y semilla Gen 1 de 12 Pokémon con stats completos", () => {
    expect(POKEMON_SEED).toHaveLength(12);
    for (const pokemon of POKEMON_SEED) {
      expect(pokemon.stats).toHaveLength(6);
    }

    expect(findSeedPokemon(150)?.name).toBe("mewtwo");
    expect(findSeedPokemon("GENGAR")?.id).toBe(94);
    expect(findSeedPokemon("")).toBeUndefined();

    const waterSeed = getSeedPokemonPage(0, 10, ["water"]);
    expect(waterSeed.items.map((p) => p.name)).toEqual(["squirtle", "lapras"]);

    expect(formatPokemonId(7)).toBe("#007");
    expect(formatPokemonName("special-attack")).toBe("Special Attack");
    expect(getPokemonTypeTone("electric")).toBe("warning");
    expect(isPokemonTypeName("dragon")).toBe(true);
    expect(isPokemonTypeName("cosmic")).toBe(false);
  });
});
