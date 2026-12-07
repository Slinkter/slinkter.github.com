/** Configuración centralizada de endpoints, paginación y caché de PokeVerse. */

export const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2";
export const RICK_MORTY_BASE_URL = "https://rickandmortyapi.com/api";

export const POKEMON_PAGE_SIZE = 12;
export const POKEMON_LRU_MAX_SIZE = 50;
export const POKEMON_LRU_TTL_MS = 15 * 60 * 1000;
export const HTTP_TIMEOUT_MS = 10_000;

export const COLLECTIBLES_STORAGE_KEY = "pokeverse-deck-v1";
