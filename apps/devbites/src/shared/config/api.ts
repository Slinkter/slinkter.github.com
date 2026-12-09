/** Configuración de endpoints externos y tiempos de caché para DevBites. */

export const GITHUB_API_BASE_URL = "https://api.github.com";
/** URL base de TheMealDB; en la demo responde el transporte local. */
export const THEMEALDB_API_BASE_URL = "https://www.themealdb.com/api/json/v1/1";

/** Tiempo de vigencia en caché LRU local para GitHub API (30 minutos). */
export const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000;

/** Tiempo en que los datos de GitHub se consideran frescos en TanStack Query (15 minutos). */
export const GITHUB_STALE_TIME_MS = 15 * 60 * 1000;

/** Tiempo en que los datos de recetas se consideran frescos en TanStack Query (15 minutos). */
export const RECIPE_STALE_TIME_MS = 15 * 60 * 1000;

/** Retardo de debounce para entradas de búsqueda (350 ms). */
export const SEARCH_DEBOUNCE_MS = 350;
