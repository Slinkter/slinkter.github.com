import {
  AppError,
  createHttpClient,
  isAppError,
  type HttpClient,
  type RequestOptions,
} from "@portfolio/shared";
import {
  CAT_BATCH_LIMIT,
  PICSUM_BASE_URL,
  PICSUM_PAGE_LIMIT,
  THE_CAT_API_BASE_URL,
} from "@/shared";
import {
  CatImageRawListSchema,
  FALLBACK_CAT_IMAGES,
  PicsumRawPhotoListSchema,
  mapCatImage,
  mapPicsumPhoto,
} from "../model/schema";
import type { CatImagesResponse, PicsumPhoto } from "../model/types";

/** Contrato del repositorio de galería fotográfica (Picsum + TheCatAPI sin API key). */
export interface GalleryRepository {
  getCarouselPhotos: (
    page?: number,
    limit?: number,
    options?: RequestOptions,
  ) => Promise<PicsumPhoto[]>;
  getCatImages: (limit?: number, options?: RequestOptions) => Promise<CatImagesResponse>;
}

/** Clientes HTTP inyectables para pruebas. */
export interface GalleryRepositoryClients {
  picsumClient?: HttpClient;
  catClient?: HttpClient;
}

const RATE_LIMIT_FALLBACK_NOTICE =
  "TheCatAPI alcanzó el límite temporal de peticiones sin clave. Se muestran tarjetas locales de respaldo mientras se restablece la cuota.";

/** Crea el repositorio de galerías visuales con validación Zod v4 y respaldo ante rate-limit. */
export function createGalleryRepository({
  picsumClient,
  catClient,
}: GalleryRepositoryClients = {}): GalleryRepository {
  const picsum =
    picsumClient ??
    createHttpClient({
      baseUrl: PICSUM_BASE_URL,
      timeoutMs: 10_000,
    });

  const cats =
    catClient ??
    createHttpClient({
      baseUrl: THE_CAT_API_BASE_URL,
      timeoutMs: 10_000,
    });

  return {
    async getCarouselPhotos(page = 1, limit = PICSUM_PAGE_LIMIT, options) {
      const safePage = Math.max(1, Math.trunc(page));
      const safeLimit = Math.min(30, Math.max(1, Math.trunc(limit)));
      const raw = await picsum.get(`v2/list?page=${safePage}&limit=${safeLimit}`, options);
      const parsed = PicsumRawPhotoListSchema.safeParse(raw);

      if (!parsed.success) {
        throw new AppError(
          "validation",
          "La respuesta de Picsum Photos no tiene el formato esperado.",
        );
      }

      return parsed.data.map(mapPicsumPhoto);
    },

    async getCatImages(limit = CAT_BATCH_LIMIT, options) {
      const safeLimit = Math.min(10, Math.max(1, Math.trunc(limit)));

      try {
        // Petición estrictamente keyless: nunca se adjunta cabecera `x-api-key`.
        const raw = await cats.get(`images/search?limit=${safeLimit}`, options);
        const parsed = CatImageRawListSchema.safeParse(raw);

        if (!parsed.success) {
          throw new AppError(
            "validation",
            "La respuesta de TheCatAPI no tiene el formato esperado.",
          );
        }

        const mapped = parsed.data
          .map((item, index) => mapCatImage(item, index))
          .filter((item): item is NonNullable<typeof item> => item !== null);

        return {
          items: mapped,
          isFallback: false,
        };
      } catch (error) {
        if (isAppError(error) && error.code === "rateLimit") {
          return {
            items: [...FALLBACK_CAT_IMAGES],
            isFallback: true,
            notice: RATE_LIMIT_FALLBACK_NOTICE,
          };
        }
        throw error;
      }
    },
  };
}

/** Instancia por defecto del repositorio de galerías visuales. */
export const galleryRepository = createGalleryRepository();
