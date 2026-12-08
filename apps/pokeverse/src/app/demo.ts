import { demoImage, type DemoRoute } from "@portfolio/shared";
import { weatherDemoRoute } from "@portfolio/weather";
import { POKEMON_SEED } from "@/entities/pokemon";

const toDto = (pokemon: (typeof POKEMON_SEED)[number]) => ({
  id: pokemon.id,
  name: pokemon.name,
  height: pokemon.heightDecimetres,
  weight: pokemon.weightHectograms,
  sprites: { front_default: pokemon.spriteUrl },
  types: pokemon.types.map((name, index) => ({ slot: index + 1, type: { name } })),
  stats: pokemon.stats.map((stat) => ({ base_stat: stat.baseStat, stat: { name: stat.name } })),
  abilities: pokemon.abilities.map((name) => ({ ability: { name } })),
});

const pokemonRoute: DemoRoute = (url) => {
  if (url.hostname !== "pokeapi.co") return undefined;
  const [, , resource, id] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const entry = (name: string) => ({ name, url: `demo/pokemon/${name}` });
  if (resource === "type") {
    const matches = POKEMON_SEED.filter((p) => p.types.some((type) => type === id));
    return { name: id, pokemon: matches.map((p) => ({ slot: 1, pokemon: entry(p.name) })) };
  }
  if (id) {
    const match = POKEMON_SEED.find((p) => p.name === id || String(p.id) === id);
    return match && toDto(match);
  }
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const limit = Number(url.searchParams.get("limit") ?? 20);
  return {
    count: POKEMON_SEED.length, next: null, previous: null,
    results: POKEMON_SEED.slice(offset, offset + limit).map((p) => entry(p.name)),
  };
};

const CHARACTERS = [
  ["Rick Sanchez", "Alive"], ["Morty Smith", "Alive"], ["Summer Smith", "Alive"],
  ["Beth Smith", "Alive"], ["Birdperson", "Dead"], ["Mr. Meeseeks", "unknown"],
].map(([name = "", status = ""], index) => ({
  id: index + 1, name, status, species: "Humanoid", type: "", gender: "unknown",
  origin: { name: "Tierra (demo)", url: "" },
  location: { name: "Ciudadela (demo)", url: "" },
  image: demoImage(name),
  episode: ["demo/episode/1"],
}));

const characterRoute: DemoRoute = (url) => {
  if (url.hostname !== "rickandmortyapi.com") return undefined;
  const [, resource, id] = url.pathname.split("/").filter(Boolean);
  if (resource === "episode") {
    return [{ id: 1, name: "Episodio demo", episode: "S01E01", air_date: "2013" }];
  }
  if (id) return CHARACTERS.find((c) => String(c.id) === id);
  const name = (url.searchParams.get("name") ?? "").toLowerCase();
  const status = url.searchParams.get("status");
  const results = CHARACTERS.filter(
    (c) => c.name.toLowerCase().includes(name) && (!status || c.status.toLowerCase() === status),
  );
  if (results.length === 0) return undefined;
  return { info: { count: results.length, pages: 1, next: null, prev: null }, results };
};

export const demoRoutes: readonly DemoRoute[] = [pokemonRoute, characterRoute, weatherDemoRoute];
