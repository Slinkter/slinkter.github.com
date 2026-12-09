import { z } from "zod";
import { isSafeHttpUrl } from "@portfolio/shared";
import {
  formatPokemonId,
  formatPokemonName,
  POKEMON_TYPE_LABELS,
  type PokemonSummary,
} from "@/entities/pokemon";
import {
  getCharacterStatusLabel,
  type CharacterSummary,
} from "@/entities/character";

/** Universos soportados en la colección unificada de PokeVerse. */
export const COLLECTIBLE_UNIVERSES = ["pokemon", "character"] as const;

/** Universo de origen de un coleccionable. */
export type CollectibleUniverse = (typeof COLLECTIBLE_UNIVERSES)[number];
/** Identificador único; evita choques de id entre universos. */
export type CollectibleKey = `${CollectibleUniverse}:${number}`;

/** Genera la clave compuesta determinista `${universe}:${id}` sin colisiones entre universos. */
export function toCollectibleKey(
  universe: CollectibleUniverse,
  id: number,
): CollectibleKey {
  return `${universe}:${id}`;
}

/** Datos para añadir un coleccionable. */
export interface CollectibleDraft {
  readonly id: number;
  readonly universe: CollectibleUniverse;
  readonly name: string;
  readonly imageUrl: string;
  readonly subtitle: string;
  readonly badges: readonly string[];
}

/** Coleccionable guardado. */
export interface CollectibleItem extends CollectibleDraft {
  readonly key: CollectibleKey;
  readonly addedAt: string;
}

const collectibleKeyPattern = /^(pokemon|character):[1-9]\d*$/;

/** Esquema Zod v4 para validar y sanear elementos persistidos en `localStorage`. */
export const collectibleItemSchema = z
  .object({
    key: z.string().regex(collectibleKeyPattern),
    id: z.number().int().positive(),
    universe: z.enum(COLLECTIBLE_UNIVERSES),
    name: z.string().min(1),
    imageUrl: z.string(),
    subtitle: z.string(),
    badges: z.array(z.string()).readonly(),
    addedAt: z.string().min(1),
  })
  .refine((item) => item.key === toCollectibleKey(item.universe, item.id), {
    message: "La clave compuesta del coleccionable no coincide con su universo e ID.",
  })
  .transform((item): CollectibleItem => ({
    ...item,
    key: toCollectibleKey(item.universe, item.id),
    imageUrl: isSafeHttpUrl(item.imageUrl) ? item.imageUrl : "",
  }));

/** Esquema resiliente: descarta elementos corruptos individuales en lugar de perder toda la colección. */
export const collectibleListSchema = z
  .array(z.unknown())
  .transform((rawItems): CollectibleItem[] => {
    const deduped = new Map<CollectibleKey, CollectibleItem>();
    for (const rawItem of rawItems) {
      const parsed = collectibleItemSchema.safeParse(rawItem);
      if (parsed.success && !deduped.has(parsed.data.key)) {
        deduped.set(parsed.data.key, parsed.data);
      }
    }
    return Array.from(deduped.values());
  });

/** Construye un borrador coleccionable a partir de un Pokémon del catálogo. */
export function pokemonToCollectibleDraft(pokemon: PokemonSummary): CollectibleDraft {
  return {
    id: pokemon.id,
    universe: "pokemon",
    name: formatPokemonName(pokemon.name),
    imageUrl: pokemon.spriteUrl,
    subtitle: `Pokédex ${formatPokemonId(pokemon.id)}`,
    badges: pokemon.types.map((typeName) => POKEMON_TYPE_LABELS[typeName]),
  };
}

/** Construye un borrador coleccionable a partir de un personaje de Rick and Morty. */
export function characterToCollectibleDraft(
  character: CharacterSummary,
): CollectibleDraft {
  return {
    id: character.id,
    universe: "character",
    name: character.name,
    imageUrl: character.imageUrl,
    subtitle: character.locationName,
    badges: [getCharacterStatusLabel(character.status), character.species],
  };
}
