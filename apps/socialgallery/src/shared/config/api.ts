/** Constantes de configuración de APIs, caché y persistencia local para SocialGallery. */

export const JSONPLACEHOLDER_BASE_URL = "https://jsonplaceholder.typicode.com";
/** URL base de Picsum; la demo no se conecta a ella. */
export const PICSUM_BASE_URL = "https://picsum.photos";
/** URL base de The Cat API; en la demo responde el transporte local. */
export const THE_CAT_API_BASE_URL = "https://api.thecatapi.com/v1";

/** Clave en `localStorage` para persistir los favoritos de la galería. */
export const FAVORITES_STORAGE_KEY = "socialgallery-favs-v1";

/** Cantidad de fotografías solicitadas por página al carrusel de Picsum. */
export const PICSUM_PAGE_LIMIT = 12;

/** Cantidad de gatos solicitados por lote en modo keyless a TheCatAPI. */
export const CAT_BATCH_LIMIT = 8;

/** Vigencia de caché en TanStack Query para el directorio y perfiles (15 min). */
export const DIRECTORY_STALE_TIME_MS = 15 * 60 * 1000;

/** Vigencia de caché en TanStack Query para galerías fotográficas (10 min). */
export const GALLERY_STALE_TIME_MS = 10 * 60 * 1000;
