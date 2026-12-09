import {
  AppError,
  createHttpClient,
  isAppError,
  type HttpClient,
} from "@portfolio/shared";
import { HTTP_TIMEOUT_MS, RICK_MORTY_BASE_URL } from "@/shared";
import {
  characterDtoSchema,
  characterListResponseSchema,
  episodeBatchResponseSchema,
  extractEpisodeIds,
  mapCharacterDtoToDetail,
  mapCharacterDtoToSummary,
  mapEpisodeDtoToSummary,
} from "../model/schema";
import type {
  CharacterDetail,
  CharacterListQuery,
  CharacterListResult,
  EpisodeSummary,
} from "../model/types";

/** Dependencias del repositorio, inyectables para pruebas. */
export interface CharacterRepositoryOptions {
  readonly httpClient?: HttpClient;
}

/** Acceso a personajes; admite cancelar cada petición. */
export interface CharacterRepository {
  getCharacters: (
    query: CharacterListQuery,
    signal?: AbortSignal,
  ) => Promise<CharacterListResult>;
  getCharacterById: (
    id: number | string,
    signal?: AbortSignal,
  ) => Promise<CharacterDetail>;
}

/**
 * Repositorio para Rick and Morty API con validación Zod v4.
 * Traduce respuestas HTTP 404 en listados filtrados a una lista vacía limpia
 * y resuelve episodios en lote sin provocar consultas N+1.
 */
export function createCharacterRepository(
  options: CharacterRepositoryOptions = {},
): CharacterRepository {
  const httpClient =
    options.httpClient ??
    createHttpClient({
      baseUrl: RICK_MORTY_BASE_URL,
      timeoutMs: HTTP_TIMEOUT_MS,
    });

  const getCharacters = async (
    query: CharacterListQuery,
    signal?: AbortSignal,
  ): Promise<CharacterListResult> => {
    const safePage = Number.isInteger(query.page) && query.page > 0 ? query.page : 1;
    const params = new URLSearchParams({ page: String(safePage) });

    const trimmedName = query.name?.trim();
    if (trimmedName) {
      params.set("name", trimmedName);
    }

    if (query.status && query.status !== "all") {
      params.set("status", query.status.toLowerCase());
    }

    try {
      const payload = await httpClient.get(`/character?${params.toString()}`, { signal });
      const parsed = characterListResponseSchema.safeParse(payload);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "El listado de Rick and Morty API no cumple con el esquema esperado.",
        );
      }

      return {
        items: parsed.data.results.map(mapCharacterDtoToSummary),
        total: parsed.data.info.count,
        totalPages: parsed.data.info.pages,
        page: safePage,
        hasNext: parsed.data.info.next !== null,
        hasPrev: parsed.data.info.prev !== null,
      };
    } catch (error) {
      if (isAppError(error) && error.code === "notFound") {
        return {
          items: [],
          total: 0,
          totalPages: 0,
          page: safePage,
          hasNext: false,
          hasPrev: false,
        };
      }
      throw error;
    }
  };

  const fetchEpisodesBatch = async (
    episodeIds: readonly number[],
    signal?: AbortSignal,
  ): Promise<readonly EpisodeSummary[]> => {
    if (episodeIds.length === 0) return [];

    try {
      const idsSegment = episodeIds.join(",");
      const payload = await httpClient.get(`/episode/${idsSegment}`, { signal });
      const parsed = episodeBatchResponseSchema.safeParse(payload);
      if (!parsed.success) return [];

      const list = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
      return list.map(mapEpisodeDtoToSummary);
    } catch (error) {
      if (signal?.aborted) throw error;
      return [];
    }
  };

  const getCharacterById = async (
    id: number | string,
    signal?: AbortSignal,
  ): Promise<CharacterDetail> => {
    const numericId = Number(String(id).trim());
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new AppError("validation", "El identificador del personaje debe ser un número válido.");
    }

    const payload = await httpClient.get(`/character/${numericId}`, { signal });
    const parsed = characterDtoSchema.safeParse(payload);
    if (!parsed.success) {
      throw new AppError(
        "validation",
        "El detalle del personaje no cumple con el esquema esperado.",
      );
    }

    const episodeIds = extractEpisodeIds(parsed.data.episode);
    const episodes = await fetchEpisodesBatch(episodeIds, signal);

    return mapCharacterDtoToDetail(parsed.data, episodes);
  };

  return {
    getCharacters,
    getCharacterById,
  };
}

/** Instancia compartida por la aplicación. */
export const characterRepository = createCharacterRepository();
