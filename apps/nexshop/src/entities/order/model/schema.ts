import { isSafeHttpUrl } from "@portfolio/shared";
import type { BadgeTone } from "@portfolio/ui";
import { z } from "zod";
import type { OrderStatus } from "./types";

export const ORDER_STATUS_VALUES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUS_VALUES);

export const paymentMethodSchema = z.enum(["card", "demo-transfer"]);

const safeHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!isSafeHttpUrl(value)) return false;
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "La URL de miniatura debe usar https://" },
  );

export const orderItemSchema = z.object({
  productId: z.string().trim().min(1),
  title: z.string().trim().min(1),
  price: z.number().finite().nonnegative(),
  quantity: z.number().int().positive(),
  thumbnail: safeHttpsUrlSchema,
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(3),
  email: z.string().trim().email(),
  address: z.string().trim().min(5),
  city: z.string().trim().min(2),
  postalCode: z.string().trim().min(3).max(16),
});

/**
 * Esquema estricto de orden persistida.
 * Usa `.strip()` (comportamiento estándar de `z.object`) para descartar
 * cualquier campo extra no permitido (como `cardNumber` o `cardCvc`).
 */
export const orderSchema = z.object({
  id: z.string().trim().min(1),
  createdAt: z.string().trim().min(1),
  status: orderStatusSchema,
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().finite().nonnegative(),
  discount: z.number().finite().nonnegative(),
  couponCode: z.string().trim().min(1).nullable(),
  shippingCost: z.number().finite().nonnegative(),
  total: z.number().finite().nonnegative(),
  shippingAddress: shippingAddressSchema,
  paymentMethod: paymentMethodSchema,
  cardLast4: z
    .string()
    .regex(/^\d{4}$/)
    .nullable(),
  weatherDeliveryNote: z.string().trim().min(1),
  mode: z.enum(["sandbox", "firebase"]),
});

export const orderListSchema = z.array(orderSchema);

/** Grafo de transiciones permitidas en el ciclo de vida de una orden. */
export const ALLOWED_ORDER_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

/** Verifica si una transición de estado de pedido está permitida. */
export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}

const ORDER_STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

const ORDER_STATUS_TONES: Readonly<Record<OrderStatus, BadgeTone>> = {
  pending: "warning",
  confirmed: "accent",
  shipped: "neutral",
  delivered: "success",
  cancelled: "danger",
};

/** Devuelve la etiqueta en español para un estado de pedido. */
export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status];
}

/** Devuelve el tono semántico del Design System para un estado de pedido. */
export function getOrderStatusTone(status: OrderStatus): BadgeTone {
  return ORDER_STATUS_TONES[status];
}
