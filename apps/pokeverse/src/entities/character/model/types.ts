import type { BadgeTone } from "@portfolio/ui";

/** Estados oficiales de personajes de la API de Rick and Morty. */
export const CHARACTER_STATUSES = ["Alive", "Dead", "unknown"] as const;

/** Estado vital del personaje. */
export type CharacterStatus = (typeof CHARACTER_STATUSES)[number];

/** Lugar asociado a un personaje. */
export interface CharacterLocation {
  readonly name: string;
  readonly url: string;
}

/** Datos breves de un episodio. */
export interface EpisodeSummary {
  readonly id: number;
  readonly name: string;
  readonly episodeCode: string;
  readonly airDate: string;
}

/** Datos de un personaje para listados. */
export interface CharacterSummary {
  readonly id: number;
  readonly name: string;
  readonly status: CharacterStatus;
  readonly species: string;
  readonly imageUrl: string;
  readonly locationName: string;
}

/** Ficha completa de un personaje. */
export interface CharacterDetail extends CharacterSummary {
  readonly gender: string;
  readonly type: string;
  readonly origin: CharacterLocation;
  readonly location: CharacterLocation;
  readonly episodeIds: readonly number[];
  readonly episodes: readonly EpisodeSummary[];
}

/** Página y filtros del listado. */
export interface CharacterListQuery {
  readonly page: number;
  readonly name?: string;
  readonly status?: CharacterStatus | "all";
}

/** Página de personajes y su paginación. */
export interface CharacterListResult {
  readonly items: readonly CharacterSummary[];
  readonly total: number;
  readonly totalPages: number;
  readonly page: number;
  readonly hasNext: boolean;
  readonly hasPrev: boolean;
}

const STATUS_LABEL_MAP: Readonly<Record<CharacterStatus, string>> = {
  Alive: "Vivo",
  Dead: "Fallecido",
  unknown: "Desconocido",
};

const STATUS_TONE_MAP: Readonly<Record<CharacterStatus, BadgeTone>> = {
  Alive: "success",
  Dead: "danger",
  unknown: "neutral",
};

/** Traduce el estado de un personaje de Rick and Morty a español accesible. */
export function getCharacterStatusLabel(status: CharacterStatus): string {
  return STATUS_LABEL_MAP[status];
}

/** Retorna el tono semántico de `@portfolio/ui` para el estado del personaje. */
export function getCharacterStatusTone(status: CharacterStatus): BadgeTone {
  return STATUS_TONE_MAP[status];
}
