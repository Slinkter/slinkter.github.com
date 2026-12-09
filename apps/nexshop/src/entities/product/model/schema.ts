import { demoImage } from "@portfolio/shared";
import { z } from "zod";

/** Imagen local usada cuando un producto trae una imagen no permitida. */
export const SAFE_PRODUCT_PLACEHOLDER_URL = demoImage("NexShop");

/** La demo solo admite imágenes locales SVG: nada se descarga de terceros. */
export function isSafeProductImageUrl(raw: string): boolean {
  return raw.trim().startsWith("data:image/svg+xml");
}

/** Devuelve la imagen si es local; si no, el marcador seguro. */
export function sanitizeProductImageUrl(raw: string | undefined): string {
  return raw && isSafeProductImageUrl(raw) ? raw.trim() : SAFE_PRODUCT_PLACEHOLDER_URL;
}

/** Valida que la imagen de un producto sea local. */
export const productImageSchema = z
  .string()
  .trim()
  .refine(isSafeProductImageUrl, { message: "La imagen debe ser local" });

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
  thumbnail: productImageSchema,
  images: z.array(productImageSchema).min(1),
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
  thumbnail: productImageSchema,
  images: z.array(productImageSchema).optional(),
  discountPercentage: z.number().finite().min(0).max(95).optional(),
  rating: z.number().finite().min(0).max(5).optional(),
  active: z.boolean().optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
});
