import { z } from "zod";
import { isSafeHttpUrl, isSafeImageUrl } from "@portfolio/shared";
import { PICSUM_BASE_URL } from "@/shared";
import type { CatImage, FavoriteItem, PicsumPhoto } from "./types";

const safeHttpOrDataImageUrl = z.string().refine(
  (value) => isSafeHttpUrl(value) || value.startsWith("data:image/svg+xml"),
  "URL de imagen no permitida.",
);

/** Esquema Zod v4 para un registro crudo devuelto por Picsum Photos `/v2/list`. */
export const PicsumRawPhotoSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((value) => String(value).trim()),
  author: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
  url: z.string().min(1),
  download_url: z.string().min(1),
});

/** Foto tal como la entrega Picsum. */
export type PicsumRawPhoto = z.infer<typeof PicsumRawPhotoSchema>;

/** Esquema Zod v4 para una lista de fotografías de Picsum Photos. */
export const PicsumRawPhotoListSchema = z.array(PicsumRawPhotoSchema);

/** Esquema Zod v4 para un registro crudo de TheCatAPI `/v1/images/search`. */
export const CatImageRawSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
});

/** Imagen tal como la entrega The Cat API. */
export type CatImageRaw = z.infer<typeof CatImageRawSchema>;

/** Esquema Zod v4 para el listado de imágenes de TheCatAPI. */
export const CatImageRawListSchema = z.array(CatImageRawSchema);

/** Esquema Zod v4 para validar favoritos persistidos en `localStorage`. */
export const FavoriteItemSchema = z.object({
  id: z.string().min(1),
  source: z.enum(["picsum", "cat"]),
  title: z.string().min(1),
  subtitle: z.string(),
  imageUrl: safeHttpOrDataImageUrl,
  thumbnailUrl: safeHttpOrDataImageUrl,
  externalUrl: z
    .string()
    .nullable()
    .transform((value) => (value && isSafeHttpUrl(value) ? value : null)),
  addedAt: z.string().min(1),
});

/** Esquema Zod v4 para la lista completa de favoritos persistidos. */
export const FavoriteItemListSchema = z.array(FavoriteItemSchema);

/**
 * Transforma un registro de Picsum en una entidad de dominio con URLs redimensionadas
 * (`/id/:id/960/540` y `/id/:id/160/90`) para mejorar LCP y evitar CLS.
 */
export function mapPicsumPhoto(raw: PicsumRawPhoto): PicsumPhoto {
  const safeId = encodeURIComponent(raw.id);
  const local = raw.download_url.startsWith("data:image/svg+xml") ? raw.download_url : null;
  return {
    id: raw.id,
    author: raw.author.trim(),
    width: raw.width,
    height: raw.height,
    pageUrl: isSafeHttpUrl(raw.url) ? raw.url : null,
    downloadUrl: isSafeImageUrl(raw.download_url)
      ? raw.download_url
      : `${PICSUM_BASE_URL}/id/${safeId}/960/540`,
    imageUrl: local ?? `${PICSUM_BASE_URL}/id/${safeId}/960/540`,
    thumbnailUrl: local ?? `${PICSUM_BASE_URL}/id/${safeId}/160/90`,
  };
}

/** Transforma un registro de TheCatAPI en una entidad `CatImage` normalizada. */
export function mapCatImage(raw: CatImageRaw, index: number): CatImage | null {
  if (!isSafeImageUrl(raw.url)) {
    return null;
  }

  return {
    id: raw.id.trim(),
    url: raw.url,
    width: raw.width ?? 640,
    height: raw.height ?? 480,
    label: `Gato #${index + 1}`,
  };
}

/** Convierte una fotografía del carrusel en un elemento listo para guardar en favoritos. */
export function photoToFavoriteInput(photo: PicsumPhoto): Omit<FavoriteItem, "addedAt"> {
  return {
    id: `picsum:${photo.id}`,
    source: "picsum",
    title: `Foto #${photo.id}`,
    subtitle: `Autor: ${photo.author}`,
    imageUrl: photo.imageUrl,
    thumbnailUrl: photo.thumbnailUrl,
    externalUrl: photo.pageUrl,
  };
}

/** Convierte una imagen de gato en un elemento listo para guardar en favoritos. */
export function catToFavoriteInput(cat: CatImage): Omit<FavoriteItem, "addedAt"> {
  return {
    id: `cat:${cat.id}`,
    source: "cat",
    title: cat.label,
    subtitle: `ID ${cat.id} · ${cat.width}×${cat.height}`,
    imageUrl: cat.url,
    thumbnailUrl: cat.url,
    externalUrl: isSafeHttpUrl(cat.url) ? cat.url : null,
  };
}

const buildFallbackCatSvg = (title: string, bgHex: string, accentHex: string): string => {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img" aria-label="${title}">`,
    `<rect width="640" height="480" fill="${bgHex}"/>`,
    `<circle cx="320" cy="235" r="95" fill="${accentHex}" opacity="0.22"/>`,
    `<polygon points="245,180 275,115 305,170" fill="${accentHex}"/>`,
    `<polygon points="395,180 365,115 335,170" fill="${accentHex}"/>`,
    `<circle cx="320" cy="235" r="78" fill="${accentHex}"/>`,
    `<circle cx="292" cy="222" r="10" fill="${bgHex}"/>`,
    `<circle cx="348" cy="222" r="10" fill="${bgHex}"/>`,
    `<polygon points="320,242 310,254 330,254" fill="${bgHex}"/>`,
    `<text x="320" y="390" text-anchor="middle" font-family="system-ui,sans-serif" font-size="24" font-weight="600" fill="${accentHex}">${title}</text>`,
    `</svg>`,
  ].join("");

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/**
 * Conjunto local de respaldo mostrado cuando TheCatAPI aplica límite de tasa (HTTP 429)
 * para mantener la interfaz usable sin requerir clave privada.
 */
export const FALLBACK_CAT_IMAGES: readonly CatImage[] = [
  {
    id: "fallback-cat-1",
    url: buildFallbackCatSvg("Gato de respaldo #1", "#f1f5f9", "#1447e6"),
    width: 640,
    height: 480,
    label: "Gato demo #1",
  },
  {
    id: "fallback-cat-2",
    url: buildFallbackCatSvg("Gato de respaldo #2", "#e2e8f0", "#0f172b"),
    width: 640,
    height: 480,
    label: "Gato demo #2",
  },
  {
    id: "fallback-cat-3",
    url: buildFallbackCatSvg("Gato de respaldo #3", "#f1f5f9", "#047857"),
    width: 640,
    height: 480,
    label: "Gato demo #3",
  },
  {
    id: "fallback-cat-4",
    url: buildFallbackCatSvg("Gato de respaldo #4", "#e2e8f0", "#b45309"),
    width: 640,
    height: 480,
    label: "Gato demo #4",
  },
];
