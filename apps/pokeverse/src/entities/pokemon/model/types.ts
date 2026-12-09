import type { BadgeTone } from "@portfolio/ui";

/** Lista exhaustiva de los 18 tipos oficiales de Pokémon. */
export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

/** Nombre de un tipo de Pokémon. */
export type PokemonTypeName = (typeof POKEMON_TYPES)[number];

/** Etiquetas en español para cada tipo Pokémon. */
export const POKEMON_TYPE_LABELS: Readonly<Record<PokemonTypeName, string>> = {
  normal: "Normal",
  fire: "Fuego",
  water: "Agua",
  electric: "Eléctrico",
  grass: "Planta",
  ice: "Hielo",
  fighting: "Lucha",
  poison: "Veneno",
  ground: "Tierra",
  flying: "Volador",
  psychic: "Psíquico",
  bug: "Bicho",
  rock: "Roca",
  ghost: "Fantasma",
  dragon: "Dragón",
  dark: "Siniestro",
  steel: "Acero",
  fairy: "Hada",
};

/** Nombres oficiales de las 6 estadísticas base. */
export type PokemonStatName =
  | "hp"
  | "attack"
  | "defense"
  | "special-attack"
  | "special-defense"
  | "speed";

/** Nombres en español de las estadísticas. */
export const POKEMON_STAT_LABELS: Readonly<Record<PokemonStatName, string>> = {
  hp: "PS",
  attack: "Ataque",
  defense: "Defensa",
  "special-attack": "Atq. Especial",
  "special-defense": "Def. Especial",
  speed: "Velocidad",
};

/** Valor máximo de referencia para escalar barras de estadísticas con `scaleX`. */
export const MAX_BASE_STAT = 255;

/** Estadística base con su etiqueta. */
export interface PokemonStat {
  readonly name: PokemonStatName;
  readonly label: string;
  readonly baseStat: number;
}

/** Datos de un Pokémon para listados. */
export interface PokemonSummary {
  readonly id: number;
  readonly name: string;
  readonly spriteUrl: string;
  readonly types: readonly PokemonTypeName[];
}

/** Ficha completa de un Pokémon. */
export interface PokemonDetail extends PokemonSummary {
  readonly heightDecimetres: number;
  readonly weightHectograms: number;
  readonly abilities: readonly string[];
  readonly stats: readonly PokemonStat[];
}

/** Origen del dato: API, caché o semilla local. */
export type PokemonDataSource = "api" | "cache" | "seed";

/** Pokémon y origen del dato. */
export interface PokemonDetailResult {
  readonly pokemon: PokemonDetail;
  readonly source: PokemonDataSource;
}

/** Paginación y filtros del listado. */
export interface PokemonListQuery {
  readonly limit: number;
  readonly offset: number;
  readonly search?: string;
  readonly types?: readonly PokemonTypeName[];
}

/** Página de Pokémon y origen de los datos. */
export interface PokemonListResult {
  readonly items: readonly PokemonSummary[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
  readonly source: PokemonDataSource;
}

const TYPE_TONE_MAP: Readonly<Record<PokemonTypeName, BadgeTone>> = {
  fire: "danger",
  fighting: "danger",
  dragon: "danger",
  water: "accent",
  ice: "accent",
  psychic: "accent",
  flying: "accent",
  grass: "success",
  bug: "success",
  poison: "success",
  electric: "warning",
  ground: "warning",
  rock: "warning",
  fairy: "warning",
  normal: "neutral",
  ghost: "neutral",
  dark: "neutral",
  steel: "neutral",
};

/** Retorna un tono semántico del Design System para representar un tipo Pokémon. */
export function getPokemonTypeTone(type: PokemonTypeName): BadgeTone {
  return TYPE_TONE_MAP[type];
}

/** Formatea el identificador de Pokédex con relleno a 3 dígitos (`#025`). */
export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}

/** Capitaliza el nombre visible de un Pokémon o habilidad separada por guiones. */
export function formatPokemonName(raw: string): string {
  return raw
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

/** Verifica en tiempo de ejecución si una cadena corresponde a un tipo Pokémon válido. */
export function isPokemonTypeName(value: string): value is PokemonTypeName {
  return (POKEMON_TYPES as readonly string[]).includes(value);
}
