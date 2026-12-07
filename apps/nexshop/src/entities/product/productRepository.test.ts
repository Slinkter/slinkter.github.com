import { demoImage } from "@portfolio/shared";
import { describe, expect, it } from "vitest";
import { FALLBACK_PRODUCTS } from "./api/fallbackCatalog";
import {
  createSandboxProductRepository,
} from "./api/productRepository";
import {
  SAFE_PRODUCT_PLACEHOLDER_URL,
  isSafeProductImageUrl,
  productInputSchema,
  sanitizeProductImageUrl,
} from "./model/schema";

describe("product schema y seguridad de URLs", () => {
  it("acepta únicamente imágenes locales y rechaza esquemas peligrosos", () => {
    expect(isSafeProductImageUrl(demoImage("x"))).toBe(true);
    expect(isSafeProductImageUrl("http://insecure.example.com/img.png")).toBe(false);
    expect(isSafeProductImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeProductImageUrl("https://cdn.ejemplo.com/img.webp")).toBe(false);
    expect(isSafeProductImageUrl("not-a-url")).toBe(false);
  });

  it("reemplaza URLs inválidas por el placeholder seguro", () => {
    expect(sanitizeProductImageUrl("javascript:alert(1)")).toBe(
      SAFE_PRODUCT_PLACEHOLDER_URL,
    );
    expect(sanitizeProductImageUrl(undefined)).toBe(SAFE_PRODUCT_PLACEHOLDER_URL);
    expect(
      sanitizeProductImageUrl(demoImage("x")),
    ).toBe(demoImage("x"));
  });

  it("rechaza producto con imagen no local en productInputSchema", () => {
    const parsed = productInputSchema.safeParse({
      title: "Producto prueba",
      description: "Descripción suficientemente larga para pasar validación.",
      price: 25,
      stock: 5,
      category: "beauty",
      thumbnail: "http://example.com/image.jpg",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("createSandboxProductRepository", () => {
  it("entrega el catálogo local sin usar la red", async () => {
    const repo = createSandboxProductRepository();
    const products = await repo.listProducts();
    expect(products).toHaveLength(FALLBACK_PRODUCTS.length);
    expect(await repo.listCategories()).toContain("sunglasses");
  });

  it("soporta CRUD local completo (crear, editar, activar/desactivar, eliminar) y descuento de stock", async () => {
    const repo = createSandboxProductRepository();

    const created = await repo.createProduct({
      title: "Mochila Urbana Impermeable",
      description:
        "Mochila resistente a la lluvia con compartimento acolchado de 15 pulgadas.",
      price: 79.9,
      stock: 10,
      category: "accessories",
      brand: "UrbanTech",
      thumbnail: demoImage("demo"),
    });

    expect(created.active).toBe(true);
    const fetched = await repo.getProductById(created.id);
    expect(fetched?.title).toBe("Mochila Urbana Impermeable");

    const updated = await repo.updateProduct(created.id, {
      price: 69.5,
      stock: 6,
    });
    expect(updated.price).toBe(69.5);
    expect(updated.stock).toBe(6);

    const deactivated = await repo.toggleProductActive(created.id);
    expect(deactivated.active).toBe(false);

    const activeOnly = await repo.listProducts({ includeInactive: false });
    expect(activeOnly.some((item) => item.id === created.id)).toBe(false);

    const withInactive = await repo.listProducts({ includeInactive: true });
    expect(withInactive.some((item) => item.id === created.id)).toBe(true);

    await repo.decrementStock([
      { productId: created.id, quantity: 2 },
      { productId: "local-1", quantity: 3 },
    ]);

    const afterDecrementLocal = await repo.getProductById(created.id);
    const afterDecrementBase = await repo.getProductById("local-1");
    expect(afterDecrementLocal?.stock).toBe(4);
    expect(afterDecrementBase?.stock).toBe(15);

    await repo.deleteProduct(created.id);
    expect(await repo.getProductById(created.id)).toBeNull();
  });
});
