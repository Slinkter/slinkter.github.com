import type {
  ListProductsOptions,
  Product,
  ProductInput,
  ProductRepository,
  StockDecrementItem,
} from "../model/types";
import { productInputSchema, productSchema } from "../model/schema";
import { FALLBACK_PRODUCTS } from "./fallbackCatalog";
import {
  applySandboxOverlay,
  readSandboxOverlay,
  writeSandboxOverlay,
} from "./sandboxStore";

/** Claves de caché centralizadas para consultas de productos con TanStack Query. */
export const productQueryKeys = {
  all: ["nexshop", "products"] as const,
  list: (includeInactive = false) =>
    ["nexshop", "products", "list", { includeInactive }] as const,
  detail: (id: string) => ["nexshop", "products", "detail", id] as const,
  categories: ["nexshop", "products", "categories"] as const,
};

/** Repositorio demo: catálogo local más cambios guardados en `localStorage`. */
export function createSandboxProductRepository(): ProductRepository {
  async function getAllMerged(): Promise<Product[]> {
    return applySandboxOverlay([...FALLBACK_PRODUCTS], readSandboxOverlay());
  }

  async function listProducts(
    options?: ListProductsOptions,
  ): Promise<Product[]> {
    const merged = await getAllMerged();
    if (options?.includeInactive) {
      return merged;
    }
    return merged.filter((product) => product.active);
  }

  async function getProductById(id: string): Promise<Product | null> {
    const merged = await getAllMerged();
    return merged.find((product) => product.id === id) ?? null;
  }

  async function listCategories(): Promise<string[]> {
    const activeProducts = await listProducts();
    return Array.from(
      new Set(activeProducts.map((product) => product.category)),
    ).sort();
  }

  async function createProduct(input: ProductInput): Promise<Product> {
    const validated = productInputSchema.parse(input);
    const created: Product = productSchema.parse({
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: validated.title,
      description: validated.description,
      price: Number(validated.price.toFixed(2)),
      discountPercentage: validated.discountPercentage ?? 0,
      rating: validated.rating ?? 4.6,
      stock: validated.stock,
      brand: validated.brand && validated.brand.length > 0 ? validated.brand : "NexShop",
      category: validated.category.toLowerCase(),
      thumbnail: validated.thumbnail,
      images:
        validated.images && validated.images.length > 0
          ? validated.images
          : [validated.thumbnail],
      active: validated.active ?? true,
      tags: validated.tags ?? [validated.category.toLowerCase()],
    });

    const overlay = readSandboxOverlay();
    writeSandboxOverlay({
      ...overlay,
      created: [created, ...overlay.created],
    });
    return created;
  }

  async function updateProduct(
    id: string,
    patch: Partial<ProductInput>,
  ): Promise<Product> {
    const existing = await getProductById(id);
    if (!existing) {
      throw new Error(`Producto no encontrado: ${id}`);
    }

    const partialValidated = productInputSchema.partial().parse(patch);
    const updatedProduct = productSchema.parse({
      ...existing,
      ...partialValidated,
      id: existing.id,
      price:
        partialValidated.price !== undefined
          ? Number(partialValidated.price.toFixed(2))
          : existing.price,
      category:
        partialValidated.category !== undefined
          ? partialValidated.category.toLowerCase()
          : existing.category,
      images:
        partialValidated.images && partialValidated.images.length > 0
          ? partialValidated.images
          : partialValidated.thumbnail
            ? [partialValidated.thumbnail]
            : existing.images,
    });

    const overlay = readSandboxOverlay();
    const isCreatedLocally = overlay.created.some((item) => item.id === id);

    if (isCreatedLocally) {
      writeSandboxOverlay({
        ...overlay,
        created: overlay.created.map((item) =>
          item.id === id ? updatedProduct : item,
        ),
      });
    } else {
      writeSandboxOverlay({
        ...overlay,
        updated: {
          ...overlay.updated,
          [id]: updatedProduct,
        },
      });
    }

    return updatedProduct;
  }

  async function toggleProductActive(id: string): Promise<Product> {
    const existing = await getProductById(id);
    if (!existing) {
      throw new Error(`Producto no encontrado: ${id}`);
    }
    return updateProduct(id, { active: !existing.active });
  }

  async function deleteProduct(id: string): Promise<void> {
    const overlay = readSandboxOverlay();
    const nextCreated = overlay.created.filter((item) => item.id !== id);
    const nextUpdated = { ...overlay.updated };
    delete nextUpdated[id];

    const deletedIds = overlay.deletedIds.includes(id)
      ? overlay.deletedIds
      : [...overlay.deletedIds, id];

    writeSandboxOverlay({
      created: nextCreated,
      updated: nextUpdated,
      deletedIds,
    });
  }

  async function decrementStock(items: StockDecrementItem[]): Promise<void> {
    const merged = await getAllMerged();
    const byId = new Map(merged.map((product) => [product.id, product]));
    const overlay = readSandboxOverlay();
    const nextUpdated = { ...overlay.updated };
    const nextCreated = [...overlay.created];

    for (const entry of items) {
      const current = byId.get(entry.productId);
      if (!current) continue;
      const nextStock = Math.max(0, current.stock - Math.max(0, entry.quantity));
      const updatedItem: Product = { ...current, stock: nextStock };

      const localIndex = nextCreated.findIndex((item) => item.id === current.id);
      if (localIndex >= 0) {
        nextCreated[localIndex] = updatedItem;
      } else {
        nextUpdated[current.id] = updatedItem;
      }
    }

    writeSandboxOverlay({
      ...overlay,
      created: nextCreated,
      updated: nextUpdated,
    });
  }

  return {
    listProducts,
    getProductById,
    listCategories,
    createProduct,
    updateProduct,
    toggleProductActive,
    deleteProduct,
    decrementStock,
  };
}

/** Instancia por defecto del repositorio de productos. */
export const productRepository: ProductRepository = createSandboxProductRepository();
