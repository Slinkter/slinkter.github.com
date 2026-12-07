import { isSafeHttpUrl } from "@portfolio/shared";
import { z } from "zod";
import type { Product } from "./types";

/** Imagen de respaldo segura (HTTPS) cuando una fuente externa trae una URL inválida. */
export const SAFE_PRODUCT_PLACEHOLDER_URL =
  "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp";

/**
 * Valida que una URL de imagen de producto pase `isSafeHttpUrl` y use
 * estrictamente protocolo `https:` (rechazando `http:`, `javascript:`, `data:`).
 */
export function isSafeProductImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!isSafeHttpUrl(trimmed)) {
    return false;
  }
  try {
    return new URL(trimmed).protocol === "https:";
  } catch {
    return false;
  }
}

/** Devuelve la URL si es HTTPS segura o el placeholder seguro en caso contrario. */
export function sanitizeProductImageUrl(raw: string | undefined): string {
  if (!raw) return SAFE_PRODUCT_PLACEHOLDER_URL;
  return isSafeProductImageUrl(raw) ? raw.trim() : SAFE_PRODUCT_PLACEHOLDER_URL;
}

/** Esquema Zod v4 estricto para URLs de imágenes de producto (`https://`). */
export const safeHttpsImageUrlSchema = z
  .string()
  .trim()
  .refine(isSafeProductImageUrl, {
    message: "La URL de imagen debe usar protocolo seguro https://",
  });

/** Esquema Zod v4 para un producto completo del dominio NexShop. */
export const productSchema = z.object({
  id: z.string().trim().min(1, "El identificador del producto es obligatorio"),
  title: z
    .string()
    .trim()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(120, "El título no puede superar los 120 caracteres"),
  description: z
    .string()
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(1000, "La descripción no puede superar los 1000 caracteres"),
  price: z.number().finite().positive("El precio debe ser mayor a 0"),
  discountPercentage: z.number().finite().min(0).max(95).default(0),
  rating: z.number().finite().min(0).max(5).default(4.5),
  stock: z.number().int("El stock debe ser un entero").min(0, "El stock no puede ser negativo"),
  brand: z.string().trim().min(1).default("NexShop"),
  category: z.string().trim().min(2, "La categoría es obligatoria"),
  thumbnail: safeHttpsImageUrlSchema,
  images: z.array(safeHttpsImageUrlSchema).min(1),
  active: z.boolean().default(true),
  tags: z.array(z.string().trim().min(1)).default([]),
});

/** Esquema Zod v4 para validar altas y ediciones de producto en el panel admin. */
export const productInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "El título debe tener entre 3 y 120 caracteres")
    .max(120, "El título debe tener entre 3 y 120 caracteres"),
  description: z
    .string()
    .trim()
    .min(10, "La descripción debe tener entre 10 y 1000 caracteres")
    .max(1000, "La descripción debe tener entre 10 y 1000 caracteres"),
  price: z.number().finite("Ingresa un precio válido").positive("El precio debe ser mayor a 0"),
  stock: z
    .number()
    .int("El stock debe ser un número entero")
    .min(0, "El stock no puede ser negativo"),
  category: z.string().trim().min(2, "Selecciona o ingresa una categoría válida"),
  brand: z.string().trim().min(1).max(60).optional(),
  thumbnail: safeHttpsImageUrlSchema,
  images: z.array(safeHttpsImageUrlSchema).optional(),
  discountPercentage: z.number().finite().min(0).max(95).optional(),
  rating: z.number().finite().min(0).max(5).optional(),
  active: z.boolean().optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
});

/** Esquema Zod v4 para payloads de DummyJSON (`/products`). */
export const dummyJsonProductSchema = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string().trim().min(1),
  description: z.string().trim().default("Producto destacado disponible en NexShop."),
  price: z.number().finite().positive(),
  discountPercentage: z.number().finite().min(0).max(95).optional().default(0),
  rating: z.number().finite().min(0).max(5).optional().default(4.3),
  stock: z.number().int().min(0).optional().default(15),
  brand: z.string().trim().optional(),
  category: z.string().trim().min(1),
  thumbnail: z.string().trim(),
  images: z.array(z.string().trim()).optional().default([]),
  tags: z.array(z.string().trim()).optional().default([]),
});

export const dummyJsonResponseSchema = z.object({
  products: z.array(dummyJsonProductSchema).min(1),
});

/** Esquema Zod v4 para payloads de FakeStore API (`/products`). */
export const fakeStoreProductSchema = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string().trim().min(1),
  description: z.string().trim().default("Artículo disponible en catálogo de respaldo."),
  price: z.number().finite().positive(),
  category: z.string().trim().min(1),
  image: z.string().trim(),
  rating: z
    .object({
      rate: z.number().finite().min(0).max(5).optional(),
      count: z.number().int().min(0).optional(),
    })
    .optional(),
});

export const fakeStoreResponseSchema = z.array(fakeStoreProductSchema).min(1);

/** Normaliza un registro validado de DummyJSON hacia el contrato de dominio `Product`. */
export function normalizeDummyJsonProduct(
  raw: z.infer<typeof dummyJsonProductSchema>,
): Product {
  const safeThumbnail = sanitizeProductImageUrl(raw.thumbnail);
  const safeImages = raw.images
    .filter(isSafeProductImageUrl)
    .map((img) => img.trim());

  const description =
    raw.description.length >= 10
      ? raw.description
      : `${raw.description} — Disponible en NexShop.`;

  return {
    id: `dj-${String(raw.id)}`,
    title: raw.title.slice(0, 120),
    description: description.slice(0, 1000),
    price: Number(raw.price.toFixed(2)),
    discountPercentage: Number(raw.discountPercentage.toFixed(1)),
    rating: Number(raw.rating.toFixed(1)),
    stock: raw.stock,
    brand: raw.brand && raw.brand.length > 0 ? raw.brand : "NexShop",
    category: raw.category.toLowerCase(),
    thumbnail: safeThumbnail,
    images: safeImages.length > 0 ? safeImages : [safeThumbnail],
    active: true,
    tags: raw.tags.length > 0 ? raw.tags : [raw.category.toLowerCase()],
  };
}

/** Normaliza un registro validado de FakeStore API hacia el contrato de dominio `Product`. */
export function normalizeFakeStoreProduct(
  raw: z.infer<typeof fakeStoreProductSchema>,
): Product {
  const numericId = Number(raw.id);
  const deterministicStock = Number.isFinite(numericId) ? ((numericId * 7) % 24) + 4 : 12;
  const safeThumbnail = sanitizeProductImageUrl(raw.image);
  const description =
    raw.description.length >= 10
      ? raw.description
      : `${raw.description} — Disponible en NexShop.`;

  return {
    id: `fs-${String(raw.id)}`,
    title: raw.title.slice(0, 120),
    description: description.slice(0, 1000),
    price: Number(raw.price.toFixed(2)),
    discountPercentage: 0,
    rating: Number((raw.rating?.rate ?? 4.2).toFixed(1)),
    stock: deterministicStock,
    brand: "NexShop Select",
    category: raw.category.toLowerCase().replace(/\s+/g, "-"),
    thumbnail: safeThumbnail,
    images: [safeThumbnail],
    active: true,
    tags: [raw.category.toLowerCase()],
  };
}
