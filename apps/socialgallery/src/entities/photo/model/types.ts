/** Fotografía optimizada proveniente de Picsum Photos. */
export interface PicsumPhoto {
  id: string;
  author: string;
  width: number;
  height: number;
  pageUrl: string | null;
  downloadUrl: string;
  imageUrl: string;
  thumbnailUrl: string;
}

/** Imagen de gato obtenida de TheCatAPI (modo sin API key) o respaldo local. */
export interface CatImage {
  id: string;
  url: string;
  width: number;
  height: number;
  label: string;
}

/** Resultado de la consulta de galería felina incluyendo bandera de respaldo ante rate-limit. */
export interface CatImagesResponse {
  items: CatImage[];
  isFallback: boolean;
  notice?: string;
}

/** Origen de un elemento guardado en favoritos. */
export type FavoriteSource = "picsum" | "cat";

/** Elemento persistido en la colección local de favoritos de SocialGallery. */
export interface FavoriteItem {
  id: string;
  source: FavoriteSource;
  title: string;
  subtitle: string;
  imageUrl: string;
  thumbnailUrl: string;
  externalUrl: string | null;
  addedAt: string;
}
