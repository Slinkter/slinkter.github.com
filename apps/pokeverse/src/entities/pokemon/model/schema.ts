import { z } from "zod";
import { isSafeHttpUrl } from "@portfolio/shared";
import {
  POKEMON_STAT_LABELS,
  POKEMON_TYPES,
  type PokemonDetail,
  type PokemonStat,
  type PokemonStatName,
  type PokemonSummary,
  type PokemonTypeName,
} from "./types";

const pokemonTypeEnum = z.enum(POKEMON_TYPES);

const pokemonStatEnum = z.enum([
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
]);

/** Esquema Zod v4 para entradas de listado de PokéAPI v2. */
export const pokemonNamedResourceSchema = z.object({
  name: z.string().min(1),
  url: z.string().min(1),
});

/** Esquema Zod v4 para respuesta paginada de `GET /pokemon`. */
export const pokemonListResponseSchema = z.object({
  count: z.number().int().nonnegative(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(pokemonNamedResourceSchema),
});

/** Esquema Zod v4 para respuesta de `GET /type/{name}`. */
export const pokemonTypeResponseSchema = z.object({
  name: pokemonTypeEnum,
  pokemon: z.array(
    z.object({
      pokemon: pokemonNamedResourceSchema,
      slot: z.number().int().positive(),
    }),
  ),
});

/** Esquema Zod v4 para respuesta de detalle de `GET /pokemon/{idOrName}`. */
export const pokemonDetailDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  height: z.number().nonnegative(),
  weight: z.number().nonnegative(),
  sprites: z.object({
    front_default: z.string().nullable().optional(),
    other: z
      .object({
        "official-artwork": z
          .object({
            front_default: z.string().nullable().optional(),
          })
          .optional(),
      })
      .optional(),
  }),
  types: z.array(
    z.object({
      slot: z.number().int().positive(),
      type: z.object({
        name: z.string().min(1),
      }),
    }),
  ),
  stats: z.array(
    z.object({
      base_stat: z.number().int().nonnegative(),
      stat: z.object({
        name: z.string().min(1),
      }),
    }),
  ),
  abilities: z
    .array(
      z.object({
        ability: z.object({
          name: z.string().min(1),
        }),
      }),
    )
    .optional()
    .default([]),
});

export type PokemonDetailDto = z.infer<typeof pokemonDetailDtoSchema>;
export type PokemonListResponseDto = z.infer<typeof pokemonListResponseSchema>;
export type PokemonTypeResponseDto = z.infer<typeof pokemonTypeResponseSchema>;

const FALLBACK_SPRITE_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

function resolveSafeSpriteUrl(dto: PokemonDetailDto): string {
  const artwork = dto.sprites.other?.["official-artwork"]?.front_default;
  if (artwork && isSafeHttpUrl(artwork)) return artwork;

  const front = dto.sprites.front_default;
  if (front && isSafeHttpUrl(front)) return front;

  return `${FALLBACK_SPRITE_BASE}/${dto.id}.png`;
}

/** Convierte un DTO validado de PokéAPI v2 al modelo de dominio `PokemonDetail`. */
export function mapPokemonDtoToDetail(dto: PokemonDetailDto): PokemonDetail {
  const types: PokemonTypeName[] = [...dto.types]
    .sort((a, b) => a.slot - b.slot)
    .map((entry) => pokemonTypeEnum.safeParse(entry.type.name))
    .filter((parsed): parsed is { success: true; data: PokemonTypeName } => parsed.success)
    .map((parsed) => parsed.data);

  const stats: PokemonStat[] = dto.stats
    .map((entry) => {
      const parsed = pokemonStatEnum.safeParse(entry.stat.name);
      if (!parsed.success) return null;
      const statName: PokemonStatName = parsed.data;
      return {
        name: statName,
        label: POKEMON_STAT_LABELS[statName],
        baseStat: entry.base_stat,
      };
    })
    .filter((stat): stat is PokemonStat => stat !== null);

  const abilities = dto.abilities.map((entry) => entry.ability.name);

  return {
    id: dto.id,
    name: dto.name.toLowerCase(),
    spriteUrl: resolveSafeSpriteUrl(dto),
    types: types.length > 0 ? types : ["normal"],
    heightDecimetres: dto.height,
    weightHectograms: dto.weight,
    abilities,
    stats,
  };
}

/** Proyecta un `PokemonDetail` a un resumen compacto para tarjetas de catálogo. */
export function mapPokemonDetailToSummary(detail: PokemonDetail): PokemonSummary {
  return {
    id: detail.id,
    name: detail.name,
    spriteUrl: detail.spriteUrl,
    types: detail.types,
  };
}
