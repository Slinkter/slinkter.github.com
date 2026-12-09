import {
  useOrderStore,
  type Order,
  type OrderItem,
} from "@/entities/order";
import {
  productRepository,
  type ProductRepository,
} from "@/entities/product";
import {
  checkoutFormSchema,
  extractLast4,
  type CheckoutFieldErrors,
  type CheckoutFormValues,
} from "./validation";

/** Datos para registrar un pedido; `repository` permite pruebas. */
export interface PlaceOrderInput {
  form: CheckoutFormValues;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingCost: number;
  total: number;
  weatherDeliveryNote: string;
  repository?: ProductRepository;
}

/** Pedido creado o errores de validación. */
export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; errors: CheckoutFieldErrors };

/**
 * Valida el formulario de checkout con Zod v4, crea una orden sanitizada
 * en `useOrderStore` (`nexshop-orders-v1`) SIN almacenar jamás el número
 * completo de tarjeta ni el CVC, y descuenta el stock en el repositorio activo.
 */
export async function placeSimulatedOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  if (input.items.length === 0) {
    return {
      ok: false,
      errors: { form: "Tu carrito está vacío. Añade productos antes de pagar." },
    };
  }

  const parsed = checkoutFormSchema.safeParse(input.form);
  if (!parsed.success) {
    const errors: CheckoutFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as keyof CheckoutFormValues] = issue.message;
      }
    }
    return { ok: false, errors };
  }

  const data = parsed.data;
  const cardLast4 =
    data.paymentMethod === "card" ? extractLast4(data.cardNumber) : null;

  const order: Order = {
    id: `NX-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending",
    items: input.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      thumbnail: item.thumbnail,
    })),
    subtotal: input.subtotal,
    discount: input.discount,
    couponCode: input.couponCode,
    shippingCost: input.shippingCost,
    total: input.total,
    shippingAddress: {
      fullName: data.fullName,
      email: data.email,
      address: data.address,
      city: data.city,
      postalCode: data.postalCode,
    },
    paymentMethod: data.paymentMethod,
    cardLast4,
    weatherDeliveryNote: input.weatherDeliveryNote,
    mode: "sandbox",
  };

  const savedOrder = useOrderStore.getState().addOrder(order);

  const repository = input.repository ?? productRepository;
  await repository.decrementStock(
    input.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
  );

  return { ok: true, order: savedOrder };
}
