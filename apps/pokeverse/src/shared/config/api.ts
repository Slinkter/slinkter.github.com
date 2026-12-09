/** Configuración centralizada de endpoints, paginación y caché de PokeVerse. */

export const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2";
/** URL base de Rick and Morty; en la demo responde el transporte local. */
export const RICK_MORTY_BASE_URL = "https://rickandmortyapi.com/api";

/** Pokémon por página. */
export const POKEMON_PAGE_SIZE = 12;
/** Máximo de entradas en la caché; acota la memoria. */
export const POKEMON_LRU_MAX_SIZE = 50;
/** Vigencia de cada entrada de la caché. */
export const POKEMON_LRU_TTL_MS = 15 * 60 * 1000;
/** Espera máxima por petición. */
export const HTTP_TIMEOUT_MS = 10_000;

/** Clave de almacenamiento de la colección; versionada. */
export const COLLECTIBLES_STORAGE_KEY = "pokeverse-deck-v1";
