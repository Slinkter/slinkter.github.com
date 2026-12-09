import { z } from "zod";

/** Códigos promocionales soportados por NexShop. */
export type CouponCode = "WELCOME10" | "SAVE5" | "VIP20";

/** Regla de un cupón de descuento. */
export interface CouponDefinition {
  code: CouponCode;
  type: "percentage" | "fixed";
  value: number;
  label: string;
}

/** Catálogo inmutable de cupones válidos. */
export const COUPONS: Readonly<Record<CouponCode, CouponDefinition>> = {
  WELCOME10: {
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    label: "10% de descuento de bienvenida",
  },
  SAVE5: {
    code: "SAVE5",
    type: "fixed",
    value: 5,
    label: "$5.00 de descuento directo",
  },
  VIP20: {
    code: "VIP20",
    type: "percentage",
    value: 20,
    label: "20% de descuento VIP",
  },
};

/** Umbral de envío gratis en dólares estadounidenses. */
export const FREE_SHIPPING_THRESHOLD = 50;

/** Costo de envío estándar cuando el subtotal tras descuento no alcanza $50. */
export const STANDARD_SHIPPING_COST = 6.99;

/** Esquema Zod v4 para normalizar y validar códigos de cupón. */
export const couponCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine(
    (code): code is CouponCode => code in COUPONS,
    "Cupón inválido. Prueba WELCOME10, SAVE5 o VIP20.",
  );

/** Datos mínimos de una línea para calcular totales. */
export interface CartCalculableItem {
  price: number;
  quantity: number;
}

/** Importes y avance hacia el envío gratis. */
export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
  hasFreeShipping: boolean;
  total: number;
}

/** Valida un código de cupón crudo ingresado por el usuario. */
export function validateCoupon(
  rawCode: string,
): { ok: true; coupon: CouponDefinition } | { ok: false; error: string } {
  const parsed = couponCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Cupón inválido. Prueba WELCOME10, SAVE5 o VIP20.",
    };
  }
  return { ok: true, coupon: COUPONS[parsed.data] };
}

const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Calcula subtotal, descuento por cupón, progreso hacia envío gratis ($50)
 * y total final (nunca menor a 0).
 */
export function calculateCartTotals(
  items: readonly CartCalculableItem[],
  couponCode: CouponCode | null,
): CartTotals {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = roundMoney(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  );

  if (itemCount === 0 || subtotal <= 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      discount: 0,
      shippingCost: 0,
      freeShippingRemaining: FREE_SHIPPING_THRESHOLD,
      freeShippingProgress: 0,
      hasFreeShipping: false,
      total: 0,
    };
  }

  let rawDiscount = 0;
  if (couponCode && couponCode in COUPONS) {
    const coupon = COUPONS[couponCode];
    rawDiscount =
      coupon.type === "percentage"
        ? (subtotal * coupon.value) / 100
        : coupon.value;
  }

  const discount = roundMoney(Math.min(subtotal, Math.max(0, rawDiscount)));
  const netSubtotal = roundMoney(Math.max(0, subtotal - discount));
  const hasFreeShipping = netSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = hasFreeShipping ? 0 : STANDARD_SHIPPING_COST;
  const freeShippingRemaining = hasFreeShipping
    ? 0
    : roundMoney(FREE_SHIPPING_THRESHOLD - netSubtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((netSubtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );
  const total = roundMoney(Math.max(0, netSubtotal + shippingCost));

  return {
    itemCount,
    subtotal,
    discount,
    shippingCost,
    freeShippingRemaining,
    freeShippingProgress,
    hasFreeShipping,
    total,
  };
}
