import type { FirebaseConfig } from "@/shared";
import { productInputSchema, productSchema } from "../model/schema";
import type {
  ListProductsOptions,
  Product,
  ProductInput,
  ProductRepository,
  StockDecrementItem,
} from "../model/types";
import { FALLBACK_PRODUCTS } from "./fallbackCatalog";

/**
 * Crea un adaptador Firestore con carga diferida (`import()`) que únicamente se
 * instancia cuando `appEnv.mode === "firebase"`.
 * Todas las lecturas y escrituras pasan validación estricta con Zod v4.
 */
export function createFirebaseProductRepository(
  config: FirebaseConfig,
): ProductRepository {
  async function getFirestoreDb() {
    const [{ getApp, getApps, initializeApp }, { getFirestore }] =
      await Promise.all([import("firebase/app"), import("firebase/firestore")]);

    const app = getApps().length > 0 ? getApp() : initializeApp(config);
    return getFirestore(app);
  }

  async function listProducts(
    options?: ListProductsOptions,
  ): Promise<Product[]> {
    const { collection, getDocs, query, where } = await import(
      "firebase/firestore"
    );
    const db = await getFirestoreDb();
    const productsRef = collection(db, "products");
    const q = options?.includeInactive
      ? query(productsRef)
      : query(productsRef, where("active", "==", true));

    const snapshot = await getDocs(q);
    const products: Product[] = [];

    for (const docSnap of snapshot.docs) {
      const parsed = productSchema.safeParse({
        id: docSnap.id,
        ...docSnap.data(),
      });
      if (parsed.success) {
        products.push(parsed.data);
      }
    }

    return products.length > 0 ? products : [...FALLBACK_PRODUCTS];
  }

  async function getProductById(id: string): Promise<Product | null> {
    const { doc, getDoc } = await import("firebase/firestore");
    const db = await getFirestoreDb();
    const docSnap = await getDoc(doc(db, "products", id));
    if (!docSnap.exists()) return null;

    const parsed = productSchema.safeParse({
      id: docSnap.id,
      ...docSnap.data(),
    });
    return parsed.success ? parsed.data : null;
  }

  async function listCategories(): Promise<string[]> {
    const products = await listProducts();
    return Array.from(new Set(products.map((item) => item.category))).sort();
  }

  async function createProduct(input: ProductInput): Promise<Product> {
    const validated = productInputSchema.parse(input);
    const { addDoc, collection } = await import("firebase/firestore");
    const db = await getFirestoreDb();
    const payload = {
      title: validated.title,
      description: validated.description,
      price: Number(validated.price.toFixed(2)),
      discountPercentage: validated.discountPercentage ?? 0,
      rating: validated.rating ?? 4.5,
      stock: validated.stock,
      brand: validated.brand ?? "NexShop",
      category: validated.category.toLowerCase(),
      thumbnail: validated.thumbnail,
      images:
        validated.images && validated.images.length > 0
          ? validated.images
          : [validated.thumbnail],
      active: validated.active ?? true,
      tags: validated.tags ?? [validated.category.toLowerCase()],
    };

    const ref = await addDoc(collection(db, "products"), payload);
    return productSchema.parse({ id: ref.id, ...payload });
  }

  async function updateProduct(
    id: string,
    patch: Partial<ProductInput>,
  ): Promise<Product> {
    const existing = await getProductById(id);
    if (!existing) {
      throw new Error(`Producto no encontrado: ${id}`);
    }
    const merged = productSchema.parse({ ...existing, ...patch, id });
    const { doc, setDoc } = await import("firebase/firestore");
    const db = await getFirestoreDb();
    await setDoc(doc(db, "products", id), merged, { merge: true });
    return merged;
  }

  async function toggleProductActive(id: string): Promise<Product> {
    const existing = await getProductById(id);
    if (!existing) {
      throw new Error(`Producto no encontrado: ${id}`);
    }
    return updateProduct(id, { active: !existing.active });
  }

  async function deleteProduct(id: string): Promise<void> {
    const { deleteDoc, doc } = await import("firebase/firestore");
    const db = await getFirestoreDb();
    await deleteDoc(doc(db, "products", id));
  }

  async function decrementStock(items: StockDecrementItem[]): Promise<void> {
    for (const item of items) {
      const existing = await getProductById(item.productId);
      if (!existing) continue;
      const nextStock = Math.max(0, existing.stock - Math.max(0, item.quantity));
      await updateProduct(item.productId, { stock: nextStock });
    }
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
