import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "@/test/setup";
import { FALLBACK_PRODUCTS } from "./api/fallbackCatalog";
import { createFirebaseProductRepository } from "./api/firebaseProductAdapter";
import {
  createProductRepository,
  createSandboxProductRepository,
} from "./api/productRepository";
import {
  SAFE_PRODUCT_PLACEHOLDER_URL,
  isSafeProductImageUrl,
  productInputSchema,
  sanitizeProductImageUrl,
} from "./model/schema";

const mockFirestoreState = {
  docs: new Map<string, Record<string, unknown>>(),
};

vi.mock("firebase/app", () => ({
  getApps: () => [],
  getApp: () => ({ name: "[DEFAULT]" }),
  initializeApp: () => ({ name: "[DEFAULT]" }),
}));

vi.mock("firebase/firestore", () => ({
  getFirestore: () => ({ __mockDb: true }),
  collection: (_db: unknown, name: string) => ({ name }),
  doc: (_db: unknown, name: string, id: string) => ({ name, id }),
  where: (field: string, op: string, value: unknown) => ({ field, op, value }),
  query: (ref: unknown, ...constraints: unknown[]) => ({ ref, constraints }),
  getDocs: async (q: { constraints?: Array<{ field: string; value: unknown }> }) => {
    const onlyActive = q.constraints?.some(
      (c) => c.field === "active" && c.value === true,
    );
    const docs = Array.from(mockFirestoreState.docs.entries())
      .filter(([, data]) => (!onlyActive ? true : data.active === true))
      .map(([id, data]) => ({ id, data: () => data }));
    return { docs };
  },
  getDoc: async (ref: { id: string }) => {
    const data = mockFirestoreState.docs.get(ref.id);
    return {
      id: ref.id,
      exists: () => data !== undefined,
      data: () => data,
    };
  },
  addDoc: async (_ref: unknown, payload: Record<string, unknown>) => {
    const id = `fb-${mockFirestoreState.docs.size + 1}`;
    mockFirestoreState.docs.set(id, payload);
    return { id };
  },
  setDoc: async (ref: { id: string }, payload: Record<string, unknown>) => {
    mockFirestoreState.docs.set(ref.id, payload);
  },
  deleteDoc: async (ref: { id: string }) => {
    mockFirestoreState.docs.delete(ref.id);
  },
}));

describe("product schema y seguridad de URLs", () => {
  it("acepta únicamente URLs https:// seguras y rechaza esquemas peligrosos", () => {
    expect(isSafeProductImageUrl("https://cdn.dummyjson.com/img.webp")).toBe(true);
    expect(isSafeProductImageUrl("http://insecure.example.com/img.png")).toBe(false);
    expect(isSafeProductImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeProductImageUrl("data:image/svg+xml,<svg/>")).toBe(false);
    expect(isSafeProductImageUrl("not-a-url")).toBe(false);
  });

  it("reemplaza URLs inválidas por el placeholder seguro", () => {
    expect(sanitizeProductImageUrl("javascript:alert(1)")).toBe(
      SAFE_PRODUCT_PLACEHOLDER_URL,
    );
    expect(sanitizeProductImageUrl(undefined)).toBe(SAFE_PRODUCT_PLACEHOLDER_URL);
    expect(
      sanitizeProductImageUrl("https://cdn.dummyjson.com/product.webp"),
    ).toBe("https://cdn.dummyjson.com/product.webp");
  });

  it("rechaza producto con URL no HTTPS en productInputSchema", () => {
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
  it("carga y normaliza productos desde DummyJSON", async () => {
    const repo = createSandboxProductRepository();
    const products = await repo.listProducts();
    expect(products).toHaveLength(5);
    expect(products[0]?.id).toBe("dj-1");
    expect(products[0]?.title).toContain("Gafas Solares");

    const categories = await repo.listCategories();
    expect(categories).toContain("sunglasses");
    expect(categories).toContain("fragrances");
  });

  it("conmuta automáticamente a FakeStore cuando DummyJSON falla", async () => {
    server.use(
      http.get("https://dummyjson.com/products", () =>
        HttpResponse.json({ message: "error" }, { status: 503 }),
      ),
    );

    const repo = createSandboxProductRepository();
    const products = await repo.listProducts();
    expect(products).toHaveLength(1);
    expect(products[0]?.id).toBe("fs-101");
    expect(products[0]?.title).toContain("FakeStore");
  });

  it("usa el catálogo local determinista cuando DummyJSON y FakeStore fallan", async () => {
    server.use(
      http.get("https://dummyjson.com/products", () => HttpResponse.error()),
      http.get("https://fakestoreapi.com/products", () => HttpResponse.error()),
    );

    const repo = createSandboxProductRepository();
    const products = await repo.listProducts();
    expect(products.length).toBe(FALLBACK_PRODUCTS.length);
    expect(products[0]?.id).toBe(FALLBACK_PRODUCTS[0]?.id);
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
      thumbnail: "https://cdn.dummyjson.com/product-images/bags/backpack.webp",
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
      { productId: "dj-1", quantity: 3 },
    ]);

    const afterDecrementLocal = await repo.getProductById(created.id);
    const afterDecrementBase = await repo.getProductById("dj-1");
    expect(afterDecrementLocal?.stock).toBe(4);
    expect(afterDecrementBase?.stock).toBe(5);

    await repo.deleteProduct(created.id);
    expect(await repo.getProductById(created.id)).toBeNull();
  });
});

describe("createFirebaseProductRepository", () => {
  it("selecciona el adaptador Firebase y ejecuta operaciones CRUD validadas", async () => {
    mockFirestoreState.docs.clear();

    const repo = createProductRepository({
      mode: "firebase",
      isSandbox: false,
      firebaseConfig: {
        apiKey: "demo-key",
        projectId: "demo-project",
      },
    });

    // Si la colección está vacía, retorna fallback seguro
    const initial = await repo.listProducts();
    expect(initial.length).toBe(FALLBACK_PRODUCTS.length);

    const created = await repo.createProduct({
      title: "Reloj Cronógrafo Acero",
      description: "Reloj resistente al agua con correa metálica pulida.",
      price: 120,
      stock: 7,
      category: "watches",
      thumbnail: "https://cdn.dummyjson.com/product-images/watches/watch.webp",
    });

    expect(created.id).toBe("fb-1");
    expect((await repo.listProducts()).some((p) => p.id === created.id)).toBe(
      true,
    );
    expect(await repo.listCategories()).toContain("watches");

    const toggled = await repo.toggleProductActive(created.id);
    expect(toggled.active).toBe(false);

    await repo.decrementStock([{ productId: created.id, quantity: 2 }]);
    expect((await repo.getProductById(created.id))?.stock).toBe(5);

    await repo.deleteProduct(created.id);
    expect(await repo.getProductById(created.id)).toBeNull();

    const directAdapter = createFirebaseProductRepository({
      apiKey: "demo-key",
      projectId: "demo-project",
    });
    await expect(
      directAdapter.updateProduct("inexistente", { price: 10 }),
    ).rejects.toThrow(/no encontrado/i);
  });
});
