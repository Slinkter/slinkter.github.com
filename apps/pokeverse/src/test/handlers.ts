import { http, HttpResponse } from "msw";
import { OPEN_METEO_BASE_URL } from "@portfolio/weather";
import { POKEAPI_BASE_URL, RICK_MORTY_BASE_URL } from "@/shared";

interface MockPokemonFixture {
  readonly id: number;
  readonly name: string;
  readonly height: number;
  readonly weight: number;
  readonly types: readonly string[];
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
  readonly specialAttack: number;
  readonly specialDefense: number;
  readonly speed: number;
  readonly abilities: readonly string[];
}

export const MOCK_POKEMON_FIXTURES: readonly MockPokemonFixture[] = [
  {
    id: 1,
    name: "bulbasaur",
    height: 7,
    weight: 69,
    types: ["grass", "poison"],
    hp: 45,
    attack: 49,
    defense: 49,
    specialAttack: 65,
    specialDefense: 65,
    speed: 45,
    abilities: ["overgrow", "chlorophyll"],
  },
  {
    id: 4,
    name: "charmander",
    height: 6,
    weight: 85,
    types: ["fire"],
    hp: 39,
    attack: 52,
    defense: 43,
    specialAttack: 60,
    specialDefense: 50,
    speed: 65,
    abilities: ["blaze", "solar-power"],
  },
  {
    id: 7,
    name: "squirtle",
    height: 5,
    weight: 90,
    types: ["water"],
    hp: 44,
    attack: 48,
    defense: 65,
    specialAttack: 50,
    specialDefense: 64,
    speed: 43,
    abilities: ["torrent"],
  },
  {
    id: 25,
    name: "pikachu",
    height: 4,
    weight: 60,
    types: ["electric"],
    hp: 35,
    attack: 55,
    defense: 40,
    specialAttack: 50,
    specialDefense: 50,
    speed: 90,
    abilities: ["static", "lightning-rod"],
  },
  {
    id: 94,
    name: "gengar",
    height: 15,
    weight: 405,
    types: ["ghost", "poison"],
    hp: 60,
    attack: 65,
    defense: 60,
    specialAttack: 130,
    specialDefense: 75,
    speed: 110,
    abilities: ["cursed-body"],
  },
];

export function buildPokemonDto(fixture: MockPokemonFixture) {
  return {
    id: fixture.id,
    name: fixture.name,
    height: fixture.height,
    weight: fixture.weight,
    sprites: {
      front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${fixture.id}.png`,
      other: {
        "official-artwork": {
          front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${fixture.id}.png`,
        },
      },
    },
    types: fixture.types.map((typeName, index) => ({
      slot: index + 1,
      type: { name: typeName },
    })),
    stats: [
      { base_stat: fixture.hp, stat: { name: "hp" } },
      { base_stat: fixture.attack, stat: { name: "attack" } },
      { base_stat: fixture.defense, stat: { name: "defense" } },
      { base_stat: fixture.specialAttack, stat: { name: "special-attack" } },
      { base_stat: fixture.specialDefense, stat: { name: "special-defense" } },
      { base_stat: fixture.speed, stat: { name: "speed" } },
    ],
    abilities: fixture.abilities.map((name) => ({ ability: { name } })),
  };
}

export const MOCK_CHARACTERS = [
  {
    id: 1,
    name: "Rick Sanchez",
    status: "Alive",
    species: "Human",
    type: "",
    gender: "Male",
    origin: { name: "Earth (C-137)", url: "https://rickandmortyapi.com/api/location/1" },
    location: {
      name: "Citadel of Ricks",
      url: "https://rickandmortyapi.com/api/location/3",
    },
    image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
    episode: [
      "https://rickandmortyapi.com/api/episode/1",
      "https://rickandmortyapi.com/api/episode/2",
    ],
  },
  {
    id: 2,
    name: "Morty Smith",
    status: "Alive",
    species: "Human",
    type: "",
    gender: "Male",
    origin: { name: "unknown", url: "" },
    location: {
      name: "Citadel of Ricks",
      url: "https://rickandmortyapi.com/api/location/3",
    },
    image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
    episode: ["https://rickandmortyapi.com/api/episode/1"],
  },
  {
    id: 25,
    name: "Armothy",
    status: "Dead",
    species: "unknown",
    type: "Self-aware arm",
    gender: "Male",
    origin: { name: "Post-Apocalyptic Earth", url: "" },
    location: { name: "Post-Apocalyptic Earth", url: "" },
    image: "https://rickandmortyapi.com/api/character/avatar/25.jpeg",
    episode: ["https://rickandmortyapi.com/api/episode/2"],
  },
];

export const MOCK_EPISODES = [
  {
    id: 1,
    name: "Pilot",
    episode: "S01E01",
    air_date: "December 2, 2013",
  },
  {
    id: 2,
    name: "Lawnmower Dog",
    episode: "S01E02",
    air_date: "December 9, 2013",
  },
];

export const MOCK_OPEN_METEO_RESPONSE = {
  latitude: -12.0464,
  longitude: -77.0428,
  timezone: "America/Lima",
  current: {
    time: "2026-12-07T15:00",
    temperature_2m: 23.4,
    apparent_temperature: 24.1,
    relative_humidity_2m: 68,
    wind_speed_10m: 12.5,
    weather_code: 0,
    is_day: 1,
  },
  hourly: {
    time: [
      "2026-12-07T15:00",
      "2026-12-07T16:00",
      "2026-12-07T17:00",
    ],
    temperature_2m: [23.4, 22.8, 21.5],
    weather_code: [0, 0, 1],
    precipitation_probability: [0, 5, 10],
  },
};

export const handlers = [
  http.get(`${POKEAPI_BASE_URL}/pokemon`, ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? "12");
    const offset = Number(url.searchParams.get("offset") ?? "0");
    const slice = MOCK_POKEMON_FIXTURES.slice(offset, offset + limit);

    return HttpResponse.json({
      count: MOCK_POKEMON_FIXTURES.length,
      next:
        offset + limit < MOCK_POKEMON_FIXTURES.length
          ? `${POKEAPI_BASE_URL}/pokemon?offset=${offset + limit}&limit=${limit}`
          : null,
      previous:
        offset > 0
          ? `${POKEAPI_BASE_URL}/pokemon?offset=${Math.max(0, offset - limit)}&limit=${limit}`
          : null,
      results: slice.map((fixture) => ({
        name: fixture.name,
        url: `${POKEAPI_BASE_URL}/pokemon/${fixture.id}/`,
      })),
    });
  }),

  http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, ({ params }) => {
    const raw = String(params.idOrName ?? "").toLowerCase();
    const match = MOCK_POKEMON_FIXTURES.find(
      (fixture) => fixture.name === raw || String(fixture.id) === raw,
    );

    if (!match) {
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    }

    return HttpResponse.json(buildPokemonDto(match));
  }),

  http.get(`${POKEAPI_BASE_URL}/type/:typeName`, ({ params }) => {
    const typeName = String(params.typeName ?? "").toLowerCase();
    const matching = MOCK_POKEMON_FIXTURES.filter((fixture) =>
      fixture.types.includes(typeName),
    );

    return HttpResponse.json({
      name: typeName,
      pokemon: matching.map((fixture, index) => ({
        slot: index + 1,
        pokemon: {
          name: fixture.name,
          url: `${POKEAPI_BASE_URL}/pokemon/${fixture.id}/`,
        },
      })),
    });
  }),

  http.get(`${RICK_MORTY_BASE_URL}/character`, ({ request }) => {
    const url = new URL(request.url);
    const nameQuery = (url.searchParams.get("name") ?? "").trim().toLowerCase();
    const statusQuery = (url.searchParams.get("status") ?? "").trim().toLowerCase();

    const filtered = MOCK_CHARACTERS.filter((character) => {
      const matchesName =
        !nameQuery || character.name.toLowerCase().includes(nameQuery);
      const matchesStatus =
        !statusQuery || character.status.toLowerCase() === statusQuery;
      return matchesName && matchesStatus;
    });

    if (filtered.length === 0) {
      return HttpResponse.json({ error: "There is nothing here" }, { status: 404 });
    }

    return HttpResponse.json({
      info: {
        count: filtered.length,
        pages: 1,
        next: null,
        prev: null,
      },
      results: filtered,
    });
  }),

  http.get(`${RICK_MORTY_BASE_URL}/character/:id`, ({ params }) => {
    const id = Number(params.id);
    const found = MOCK_CHARACTERS.find((character) => character.id === id);

    if (!found) {
      return HttpResponse.json({ error: "Character not found" }, { status: 404 });
    }

    return HttpResponse.json(found);
  }),

  http.get(`${RICK_MORTY_BASE_URL}/episode/:ids`, ({ params }) => {
    const rawIds = String(params.ids ?? "")
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((num) => Number.isInteger(num) && num > 0);

    const matched = MOCK_EPISODES.filter((episode) => rawIds.includes(episode.id));
    if (matched.length === 0) {
      return HttpResponse.json({ error: "Episode not found" }, { status: 404 });
    }

    if (rawIds.length === 1 && matched[0]) {
      return HttpResponse.json(matched[0]);
    }

    return HttpResponse.json(matched);
  }),

  http.get(`${OPEN_METEO_BASE_URL}/forecast`, () =>
    HttpResponse.json(MOCK_OPEN_METEO_RESPONSE),
  ),
];
