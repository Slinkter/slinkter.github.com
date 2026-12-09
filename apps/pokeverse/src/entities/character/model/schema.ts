import { z } from "zod";
import { isSafeHttpUrl, isSafeImageUrl } from "@portfolio/shared";
import {
  CHARACTER_STATUSES,
  type CharacterDetail,
  type CharacterSummary,
  type EpisodeSummary,
} from "./types";

const characterStatusSchema = z.enum(CHARACTER_STATUSES).catch("unknown");

const characterLocationSchema = z.object({
  name: z.string().min(1),
  url: z.string(),
});

/** Esquema Zod v4 para un personaje individual de Rick and Morty API. */
export const characterDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  status: characterStatusSchema,
  species: z.string().min(1),
  type: z.string().default(""),
  gender: z.string().default("unknown"),
  origin: characterLocationSchema,
  location: characterLocationSchema,
  image: z.string().min(1),
  episode: z.array(z.string()).default([]),
});

/** Esquema Zod v4 para el listado paginado de `GET /character`. */
export const characterListResponseSchema = z.object({
  info: z.object({
    count: z.number().int().nonnegative(),
    pages: z.number().int().nonnegative(),
    next: z.string().nullable(),
    prev: z.string().nullable(),
  }),
  results: z.array(characterDtoSchema),
});

/** Esquema Zod v4 para un episodio individual de `GET /episode/{id}`. */
export const episodeDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  episode: z.string().min(1),
  air_date: z.string().default(""),
});

/** Rick and Morty devuelve objeto para 1 episodio y array para varios. */
export const episodeBatchResponseSchema = z.union([
  episodeDtoSchema,
  z.array(episodeDtoSchema),
]);

/** Personaje tal como lo entrega la API. */
export type CharacterDto = z.infer<typeof characterDtoSchema>;
/** Episodio tal como lo entrega la API. */
export type EpisodeDto = z.infer<typeof episodeDtoSchema>;

/** Extrae identificadores numéricos únicos desde URLs de episodios. */
export function extractEpisodeIds(episodeUrls: readonly string[]): readonly number[] {
  const ids = new Set<number>();
  for (const url of episodeUrls) {
    const match = /\/(\d+)\/?$/.exec(url);
    if (match?.[1]) {
      const parsed = Number(match[1]);
      if (Number.isInteger(parsed) && parsed > 0) {
        ids.add(parsed);
      }
    }
  }
  return Array.from(ids);
}

/** Convierte un DTO validado al resumen para tarjetas del catálogo. */
export function mapCharacterDtoToSummary(dto: CharacterDto): CharacterSummary {
  return {
    id: dto.id,
    name: dto.name,
    status: dto.status,
    species: dto.species,
    imageUrl: isSafeImageUrl(dto.image) ? dto.image : "",
    locationName: dto.location.name,
  };
}

/** Convierte un episodio DTO validado al modelo `EpisodeSummary`. */
export function mapEpisodeDtoToSummary(dto: EpisodeDto): EpisodeSummary {
  return {
    id: dto.id,
    name: dto.name,
    episodeCode: dto.episode,
    airDate: dto.air_date,
  };
}

/** Convierte un personaje DTO + episodios en el modelo completo `CharacterDetail`. */
export function mapCharacterDtoToDetail(
  dto: CharacterDto,
  episodes: readonly EpisodeSummary[] = [],
): CharacterDetail {
  const summary = mapCharacterDtoToSummary(dto);
  return {
    ...summary,
    gender: dto.gender,
    type: dto.type,
    origin: {
      name: dto.origin.name,
      url: isSafeHttpUrl(dto.origin.url) ? dto.origin.url : "",
    },
    location: {
      name: dto.location.name,
      url: isSafeHttpUrl(dto.location.url) ? dto.location.url : "",
    },
    episodeIds: extractEpisodeIds(dto.episode),
    episodes,
  };
}
