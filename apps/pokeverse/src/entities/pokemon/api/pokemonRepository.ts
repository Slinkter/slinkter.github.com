import {
  AppError,
  createHttpClient,
  createLruCache,
  isAppError,
  type HttpClient,
} from "@portfolio/shared";
import {
  HTTP_TIMEOUT_MS,
  POKEAPI_BASE_URL,
  POKEMON_LRU_MAX_SIZE,
  POKEMON_LRU_TTL_MS,
} from "@/shared";
import {
  mapPokemonDetailToSummary,
  mapPokemonDtoToDetail,
  pokemonDetailDtoSchema,
  pokemonListResponseSchema,
  pokemonTypeResponseSchema,
} from "../model/schema";
import { findSeedPokemon, getSeedPokemonPage } from "../model/seed";
import type {
  PokemonDetail,
  PokemonDetailResult,
  PokemonListQuery,
  PokemonListResult,
  PokemonSummary,
} from "../model/types";

/** Dependencias y límites de caché del repositorio. */
export interface PokemonRepositoryOptions {
  readonly httpClient?: HttpClient;
  readonly maxCacheSize?: number;
  readonly cacheTtlMs?: number;
}

/** Acceso a Pokémon con caché; admite cancelar cada petición. */
export interface PokemonRepository {
  getPokemonByIdOrName: (
    idOrName: string | number,
    signal?: AbortSignal,
  ) => Promise<PokemonDetailResult>;
  getPokemonList: (
    query: PokemonListQuery,
    signal?: AbortSignal,
  ) => Promise<PokemonListResult>;
  clearCache: () => void;
  getCacheSize: () => number;
}

function isFallbackEligibleError(error: unknown): boolean {
  if (!isAppError(error)) return true;
  return (
    error.code === "network" ||
    error.code === "timeout" ||
    error.code === "http" ||
    error.code === "rateLimit"
  );
}

/**
 * Crea el repositorio de PokéAPI v2 respaldado por caché LRU real (`createLruCache`).
 * Cumple ADR-0001:
 * - Cada lectura exitosa en caché promueve el elemento a MRU en O(1).
 * - La semilla Gen 1 se consulta únicamente en el `catch` de errores de red/API,
 *   sin sobrescribir nunca datos reales ni contaminar la caché LRU.
 */
export function createPokemonRepository(
  options: PokemonRepositoryOptions = {},
): PokemonRepository {
  const httpClient =
    options.httpClient ??
    createHttpClient({
      baseUrl: POKEAPI_BASE_URL,
      timeoutMs: HTTP_TIMEOUT_MS,
    });
  const cache = createLruCache<string, PokemonDetail>(
    options.maxCacheSize ?? POKEMON_LRU_MAX_SIZE,
    options.cacheTtlMs ?? POKEMON_LRU_TTL_MS,
  );
  const nameToCanonicalId = new Map<string, string>();

  const resolveCacheKey = (normalized: string): string =>
    nameToCanonicalId.get(normalized) ?? normalized;

  const getPokemonByIdOrName = async (
    idOrName: string | number,
    signal?: AbortSignal,
  ): Promise<PokemonDetailResult> => {
    const normalized = String(idOrName).trim().toLowerCase();
    if (!normalized) {
      throw new AppError("validation", "Debes especificar un ID o nombre de Pokémon válido.");
    }

    const cacheKey = resolveCacheKey(normalized);
    const cached = cache.get(cacheKey);
    if (cached) {
      return { pokemon: cached, source: "cache" };
    }

    try {
      const payload = await httpClient.get(`/pokemon/${encodeURIComponent(normalized)}`, {
        signal,
      });
      const parsed = pokemonDetailDtoSchema.safeParse(payload);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "La respuesta de PokéAPI no cumple con el esquema esperado.",
        );
      }

      const detail = mapPokemonDtoToDetail(parsed.data);
      const canonicalId = String(detail.id);
      nameToCanonicalId.set(detail.name, canonicalId);
      cache.set(canonicalId, detail);

      return { pokemon: detail, source: "api" };
    } catch (error) {
      if (signal?.aborted) throw error;

      if (isFallbackEligibleError(error)) {
        const seedMatch = findSeedPokemon(normalized);
        if (seedMatch) {
          return { pokemon: seedMatch, source: "seed" };
        }
      }

      throw error;
    }
  };

  const resolveSummaries = async (
    namesOrIds: readonly string[],
    signal?: AbortSignal,
  ): Promise<{ items: PokemonSummary[]; anySeed: boolean; allCache: boolean }> => {
    const details = await Promise.all(
      namesOrIds.map((identifier) => getPokemonByIdOrName(identifier, signal)),
    );

    const anySeed = details.some((entry) => entry.source === "seed");
    const allCache = details.length > 0 && details.every((entry) => entry.source === "cache");
    return {
      items: details.map((entry) => mapPokemonDetailToSummary(entry.pokemon)),
      anySeed,
      allCache,
    };
  };

  const getPokemonList = async (
    query: PokemonListQuery,
    signal?: AbortSignal,
  ): Promise<PokemonListResult> => {
    const { limit, offset, types } = query;
    const trimmedSearch = query.search?.trim().toLowerCase() ?? "";

    if (trimmedSearch.length > 0) {
      try {
        const result = await getPokemonByIdOrName(trimmedSearch, signal);
        const matchesType =
          !types ||
          types.length === 0 ||
          result.pokemon.types.some((pokemonType) => types.includes(pokemonType));

        return {
          items: matchesType ? [mapPokemonDetailToSummary(result.pokemon)] : [],
          total: matchesType ? 1 : 0,
          limit,
          offset: 0,
          source: result.source,
        };
      } catch (error) {
        if (isAppError(error) && error.code === "notFound") {
          return { items: [], total: 0, limit, offset: 0, source: "api" };
        }
        throw error;
      }
    }

    if (types && types.length > 0) {
      try {
        const uniqueNames = new Set<string>();
        const typePayloads = await Promise.all(
          types.map((typeName) =>
            httpClient.get(`/type/${encodeURIComponent(typeName)}`, { signal }),
          ),
        );

        for (const payload of typePayloads) {
          const parsed = pokemonTypeResponseSchema.safeParse(payload);
          if (!parsed.success) {
            throw new AppError(
              "validation",
              "La respuesta de tipos de PokéAPI no cumple con el esquema esperado.",
            );
          }
          for (const entry of parsed.data.pokemon) {
            uniqueNames.add(entry.pokemon.name.toLowerCase());
          }
        }

        const allMatching = Array.from(uniqueNames);
        const pageSlice = allMatching.slice(offset, offset + limit);
        const resolved = await resolveSummaries(pageSlice, signal);

        return {
          items: resolved.items,
          total: allMatching.length,
          limit,
          offset,
          source: resolved.anySeed ? "seed" : resolved.allCache ? "cache" : "api",
        };
      } catch (error) {
        if (signal?.aborted) throw error;
        if (isFallbackEligibleError(error)) {
          const fallback = getSeedPokemonPage(offset, limit, types);
          return {
            items: fallback.items.map(mapPokemonDetailToSummary),
            total: fallback.total,
            limit,
            offset,
            source: "seed",
          };
        }
        throw error;
      }
    }

    try {
      const payload = await httpClient.get(`/pokemon?limit=${limit}&offset=${offset}`, {
        signal,
      });
      const parsed = pokemonListResponseSchema.safeParse(payload);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "El listado paginado de PokéAPI no cumple con el esquema esperado.",
        );
      }

      const names = parsed.data.results.map((entry) => entry.name.toLowerCase());
      const resolved = await resolveSummaries(names, signal);

      return {
        items: resolved.items,
        total: parsed.data.count,
        limit,
        offset,
        source: resolved.anySeed ? "seed" : resolved.allCache ? "cache" : "api",
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      if (isFallbackEligibleError(error)) {
        const fallback = getSeedPokemonPage(offset, limit);
        return {
          items: fallback.items.map(mapPokemonDetailToSummary),
          total: fallback.total,
          limit,
          offset,
          source: "seed",
        };
      }
      throw error;
    }
  };

  return {
    getPokemonByIdOrName,
    getPokemonList,
    clearCache() {
      cache.clear();
      nameToCanonicalId.clear();
    },
    getCacheSize() {
      return cache.size;
    },
  };
}

/** Instancia compartida para que la caché sea única. */
export const pokemonRepository = createPokemonRepository();
