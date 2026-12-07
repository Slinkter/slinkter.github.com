import type { AppMode } from "@/shared";

/** Ciclo de estados permitido para una orden de NexShop. */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

/** Método de pago simulado (nunca almacena PAN completo ni CVC). */
export type PaymentMethod = "card" | "demo-transfer";

/** Línea de producto congelada al momento de confirmar una orden. */
export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  thumbnail: string;
}

/** Datos de envío capturados durante el checkout. */
export interface ShippingAddress {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

/** Orden persistida (solo conserva `cardLast4`, jamás PAN ni CVC). */
export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingCost: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  cardLast4: string | null;
  weatherDeliveryNote: string;
  mode: AppMode;
}
