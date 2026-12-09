import { readStorage, writeStorage } from "@portfolio/shared";
import { z } from "zod";
import { productSchema } from "../model/schema";
import type { Product } from "../model/types";

/** Clave de almacenamiento de los cambios de inventario; versionada. */
export const SANDBOX_INVENTORY_KEY = "nexshop-sandbox-inventory-v1";

const productPatchSchema = productSchema.partial();

const sandboxOverlaySchema = z.object({
  created: z.array(productSchema).default([]),
  updated: z.record(z.string(), productPatchSchema).default({}),
  deletedIds: z.array(z.string()).default([]),
});

/** Altas, cambios y bajas locales que se superponen al catálogo. */
export type SandboxInventoryOverlay = z.infer<typeof sandboxOverlaySchema>;

const EMPTY_OVERLAY: SandboxInventoryOverlay = {
  created: [],
  updated: {},
  deletedIds: [],
};

/** Lee el overlay de mutaciones locales de inventario del modo Sandbox. */
export function readSandboxOverlay(): SandboxInventoryOverlay {
  return readStorage(SANDBOX_INVENTORY_KEY, sandboxOverlaySchema, EMPTY_OVERLAY);
}

/** Persiste el overlay de mutaciones locales de inventario del modo Sandbox. */
export function writeSandboxOverlay(overlay: SandboxInventoryOverlay): void {
  writeStorage(SANDBOX_INVENTORY_KEY, overlay);
}

/** Limpia el overlay local de inventario (útil para pruebas o reinicio demo). */
export function resetSandboxOverlay(): void {
  writeSandboxOverlay(EMPTY_OVERLAY);
}

/**
 * Combina el catálogo base (DummyJSON, FakeStore o respaldo local) con las
 * mutaciones locales del modo Sandbox (altas, ediciones, activación y borrados).
 */
export function applySandboxOverlay(
  baseProducts: readonly Product[],
  overlay: SandboxInventoryOverlay,
): Product[] {
  const deletedSet = new Set(overlay.deletedIds);
  const merged = new Map<string, Product>();

  for (const product of baseProducts) {
    if (deletedSet.has(product.id)) continue;
    const patch = overlay.updated[product.id];
    merged.set(product.id, patch ? { ...product, ...patch } : product);
  }

  for (const createdProduct of overlay.created) {
    if (deletedSet.has(createdProduct.id)) continue;
    const patch = overlay.updated[createdProduct.id];
    merged.set(
      createdProduct.id,
      patch ? { ...createdProduct, ...patch } : createdProduct,
    );
  }

  return Array.from(merged.values());
}
