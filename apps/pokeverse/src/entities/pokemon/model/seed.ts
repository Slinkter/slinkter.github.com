import { demoImage } from "@portfolio/shared";
import {
  POKEMON_STAT_LABELS,
  type PokemonDetail,
  type PokemonStat,
  type PokemonStatName,
  type PokemonTypeName,
} from "./types";

function createStats(
  hp: number,
  attack: number,
  defense: number,
  specialAttack: number,
  specialDefense: number,
  speed: number,
): readonly PokemonStat[] {
  const entries: readonly [PokemonStatName, number][] = [
    ["hp", hp],
    ["attack", attack],
    ["defense", defense],
    ["special-attack", specialAttack],
    ["special-defense", specialDefense],
    ["speed", speed],
  ];
  return entries.map(([name, baseStat]) => ({
    name,
    label: POKEMON_STAT_LABELS[name],
    baseStat,
  }));
}

/**
 * Semilla ligera de respaldo offline de 12 Pokémon icónicos de Gen 1 con estadísticas base.
 * Según ADR-0001, solo se utiliza en el bloque `catch` ante fallos de red/API,
 * nunca en el camino feliz ni contaminando la caché LRU.
 */
export const POKEMON_SEED: readonly PokemonDetail[] = [
  {
    id: 1,
    name: "bulbasaur",
    spriteUrl: demoImage("bulbasaur"),
    types: ["grass", "poison"],
    heightDecimetres: 7,
    weightHectograms: 69,
    abilities: ["overgrow", "chlorophyll"],
    stats: createStats(45, 49, 49, 65, 65, 45),
  },
  {
    id: 4,
    name: "charmander",
    spriteUrl: demoImage("charmander"),
    types: ["fire"],
    heightDecimetres: 6,
    weightHectograms: 85,
    abilities: ["blaze", "solar-power"],
    stats: createStats(39, 52, 43, 60, 50, 65),
  },
  {
    id: 7,
    name: "squirtle",
    spriteUrl: demoImage("squirtle"),
    types: ["water"],
    heightDecimetres: 5,
    weightHectograms: 90,
    abilities: ["torrent", "rain-dish"],
    stats: createStats(44, 48, 65, 50, 64, 43),
  },
  {
    id: 25,
    name: "pikachu",
    spriteUrl: demoImage("pikachu"),
    types: ["electric"],
    heightDecimetres: 4,
    weightHectograms: 60,
    abilities: ["static", "lightning-rod"],
    stats: createStats(35, 55, 40, 50, 50, 90),
  },
  {
    id: 39,
    name: "jigglypuff",
    spriteUrl: demoImage("jigglypuff"),
    types: ["normal", "fairy"],
    heightDecimetres: 5,
    weightHectograms: 55,
    abilities: ["cute-charm", "competitive"],
    stats: createStats(115, 45, 20, 45, 25, 20),
  },
  {
    id: 94,
    name: "gengar",
    spriteUrl: demoImage("gengar"),
    types: ["ghost", "poison"],
    heightDecimetres: 15,
    weightHectograms: 405,
    abilities: ["cursed-body"],
    stats: createStats(60, 65, 60, 130, 75, 110),
  },
  {
    id: 123,
    name: "scyther",
    spriteUrl: demoImage("scyther"),
    types: ["bug", "flying"],
    heightDecimetres: 15,
    weightHectograms: 560,
    abilities: ["swarm", "technician"],
    stats: createStats(70, 110, 80, 55, 80, 105),
  },
  {
    id: 131,
    name: "lapras",
    spriteUrl: demoImage("lapras"),
    types: ["water", "ice"],
    heightDecimetres: 25,
    weightHectograms: 2200,
    abilities: ["water-absorb", "shell-armor"],
    stats: createStats(130, 85, 80, 85, 95, 60),
  },
  {
    id: 133,
    name: "eevee",
    spriteUrl: demoImage("eevee"),
    types: ["normal"],
    heightDecimetres: 3,
    weightHectograms: 65,
    abilities: ["run-away", "adaptability"],
    stats: createStats(55, 55, 50, 45, 65, 55),
  },
  {
    id: 143,
    name: "snorlax",
    spriteUrl: demoImage("snorlax"),
    types: ["normal"],
    heightDecimetres: 21,
    weightHectograms: 4600,
    abilities: ["immunity", "thick-fat"],
    stats: createStats(160, 110, 65, 65, 110, 30),
  },
  {
    id: 149,
    name: "dragonite",
    spriteUrl: demoImage("dragonite"),
    types: ["dragon", "flying"],
    heightDecimetres: 22,
    weightHectograms: 2100,
    abilities: ["inner-focus", "multiscale"],
    stats: createStats(91, 134, 95, 100, 100, 80),
  },
  {
    id: 150,
    name: "mewtwo",
    spriteUrl: demoImage("mewtwo"),
    types: ["psychic"],
    heightDecimetres: 20,
    weightHectograms: 1220,
    abilities: ["pressure", "unnerve"],
    stats: createStats(106, 110, 90, 154, 90, 130),
  },
];

const SEED_BY_ID = new Map<number, PokemonDetail>(
  POKEMON_SEED.map((pokemon) => [pokemon.id, pokemon]),
);

const SEED_BY_NAME = new Map<string, PokemonDetail>(
  POKEMON_SEED.map((pokemon) => [pokemon.name, pokemon]),
);

/** Busca en O(1) un Pokémon en la semilla offline por ID numérico o nombre. */
export function findSeedPokemon(idOrName: string | number): PokemonDetail | undefined {
  const normalized = String(idOrName).trim().toLowerCase();
  if (!normalized) return undefined;

  const numericId = Number(normalized);
  if (Number.isInteger(numericId) && numericId > 0) {
    return SEED_BY_ID.get(numericId);
  }

  return SEED_BY_NAME.get(normalized);
}

/** Filtra y pagina la semilla offline para respaldo ante fallos de red. */
export function getSeedPokemonPage(
  offset: number,
  limit: number,
  types?: readonly PokemonTypeName[],
): { readonly items: readonly PokemonDetail[]; readonly total: number } {
  const filtered =
    types && types.length > 0
      ? POKEMON_SEED.filter((pokemon) =>
          pokemon.types.some((pokemonType) => types.includes(pokemonType)),
        )
      : POKEMON_SEED;

  return {
    items: filtered.slice(offset, offset + limit),
    total: filtered.length,
  };
}
