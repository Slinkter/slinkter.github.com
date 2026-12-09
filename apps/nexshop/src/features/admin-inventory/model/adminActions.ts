import {
  useOrderStore,
  type Order,
  type OrderStatus,
} from "@/entities/order";
import {
  productInputSchema,
  productRepository,
  type Product,
  type ProductInput,
  type ProductRepository,
} from "@/entities/product";

/** Errores por campo; `form` agrupa los generales. */
export type AdminProductFieldErrors = Partial<
  Record<keyof ProductInput | "form", string>
>;

/** Producto guardado o errores de validación. */
export type AdminProductActionResult =
  | { ok: true; product: Product }
  | { ok: false; errors: AdminProductFieldErrors };

/** Cifras resumidas del panel de administración. */
export interface AdminDashboardMetrics {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  grossRevenue: number;
}

/** Valida con Zod v4 y crea un producto en el repositorio activo. */
export async function createAdminProduct(
  input: ProductInput,
  repository: ProductRepository = productRepository,
): Promise<AdminProductActionResult> {
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    const errors: AdminProductFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as keyof ProductInput] = issue.message;
      }
    }
    return { ok: false, errors };
  }

  try {
    const product = await repository.createProduct(parsed.data);
    return { ok: true, product };
  } catch (error) {
    return {
      ok: false,
      errors: {
        form:
          error instanceof Error
            ? error.message
            : "No se pudo crear el producto.",
      },
    };
  }
}

/** Valida parcialmente con Zod v4 y actualiza un producto existente. */
export async function updateAdminProduct(
  id: string,
  patch: Partial<ProductInput>,
  repository: ProductRepository = productRepository,
): Promise<AdminProductActionResult> {
  const parsed = productInputSchema.partial().safeParse(patch);
  if (!parsed.success) {
    const errors: AdminProductFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as keyof ProductInput] = issue.message;
      }
    }
    return { ok: false, errors };
  }

  try {
    const product = await repository.updateProduct(id, parsed.data);
    return { ok: true, product };
  } catch (error) {
    return {
      ok: false,
      errors: {
        form:
          error instanceof Error
            ? error.message
            : "No se pudo actualizar el producto.",
      },
    };
  }
}

/** Activa o desactiva la visibilidad pública de un producto en el catálogo. */
export async function toggleAdminProductActive(
  id: string,
  repository: ProductRepository = productRepository,
): Promise<Product> {
  return repository.toggleProductActive(id);
}

/** Elimina un producto del inventario activo. */
export async function deleteAdminProduct(
  id: string,
  repository: ProductRepository = productRepository,
): Promise<void> {
  await repository.deleteProduct(id);
}

/**
 * Ejecuta una transición validada de estado de orden
 * (`pending` -> `confirmed` -> `shipped` -> `delivered` / `cancelled`).
 */
export function transitionAdminOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
): { ok: true; order: Order } | { ok: false; error: string } {
  return useOrderStore.getState().updateOrderStatus(orderId, nextStatus);
}

/** Calcula métricas resumen para las tarjetas KPI del panel de administración. */
export function getAdminDashboardMetrics(
  products: readonly Product[],
  orders: readonly Order[],
): AdminDashboardMetrics {
  const activeProducts = products.filter((item) => item.active).length;
  const lowStockProducts = products.filter(
    (item) => item.active && item.stock <= 5,
  ).length;
  const pendingOrders = orders.filter(
    (order) => order.status === "pending" || order.status === "confirmed",
  ).length;
  const grossRevenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((acc, order) => acc + order.total, 0);

  return {
    totalProducts: products.length,
    activeProducts,
    lowStockProducts,
    totalOrders: orders.length,
    pendingOrders,
    grossRevenue: Math.round((grossRevenue + Number.EPSILON) * 100) / 100,
  };
}
