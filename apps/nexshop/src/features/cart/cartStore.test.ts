import { describe, expect, it } from "vitest";
import type { Product } from "@/entities/product";
import { CART_STORAGE_KEY, useCartStore } from "./model/cartStore";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  calculateCartTotals,
  validateCoupon,
} from "./model/coupons";

function makeProduct(overrides?: Partial<Product>): Product {
  return {
    id: "prod-1",
    title: "Gafas Solares Polaris",
    description: "Lentes polarizados UV400 con montura resistente.",
    price: 30,
    discountPercentage: 0,
    rating: 4.8,
    stock: 3,
    brand: "Solarix",
    category: "sunglasses",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
    ],
    active: true,
    tags: ["sunglasses"],
    ...overrides,
  };
}

describe("cartStore y cálculo de totales/cupones", () => {
  it("acota la cantidad al stock disponible y rechaza productos agotados", () => {
    const outOfStock = makeProduct({ id: "out", stock: 0 });
    expect(useCartStore.getState().addItem(outOfStock, 1)).toBe(false);
    expect(useCartStore.getState().items).toHaveLength(0);

    const product = makeProduct({ stock: 3 });
    expect(useCartStore.getState().addItem(product, 2)).toBe(true);
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);

    // Intentar añadir 5 más se acota a 3 (stock máximo)
    expect(useCartStore.getState().addItem(product, 5)).toBe(true);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    // Ya en el límite retorna false
    expect(useCartStore.getState().addItem(product, 1)).toBe(false);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    // Persiste en localStorage bajo nexshop-cart-v1
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    expect(stored).toContain("prod-1");
  });

  it("actualiza cantidades, elimina al llegar a 0 y limpia el cupón al vaciar", () => {
    const product = makeProduct({ stock: 5 });
    useCartStore.getState().addItem(product, 2);
    useCartStore.getState().applyCoupon("welcome10");
    expect(useCartStore.getState().couponCode).toBe("WELCOME10");

    useCartStore.getState().updateQuantity(product.id, 10);
    expect(useCartStore.getState().items[0]?.quantity).toBe(5);

    useCartStore.getState().updateQuantity(product.id, 0);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().addItem(product, 1);
    useCartStore.getState().removeItem(product.id);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().couponCode).toBeNull();
  });

  it("valida cupones WELCOME10, SAVE5, VIP20 y rechaza desconocidos", () => {
    expect(validateCoupon("  welcome10 ").ok).toBe(true);
    expect(validateCoupon("SAVE5").ok).toBe(true);
    expect(validateCoupon("vip20").ok).toBe(true);
    expect(validateCoupon("INVALIDO").ok).toBe(false);
    expect(useCartStore.getState().applyCoupon("NOEXISTE").ok).toBe(false);
  });

  it("aplica descuentos y envío gratis a partir de $50 sin permitir total negativo", () => {
    const under50 = calculateCartTotals([{ price: 30, quantity: 1 }], null);
    expect(under50.subtotal).toBe(30);
    expect(under50.shippingCost).toBe(STANDARD_SHIPPING_COST);
    expect(under50.hasFreeShipping).toBe(false);
    expect(under50.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD - 30);

    const welcome10 = calculateCartTotals(
      [{ price: 30, quantity: 2 }],
      "WELCOME10",
    );
    expect(welcome10.subtotal).toBe(60);
    expect(welcome10.discount).toBe(6);
    expect(welcome10.hasFreeShipping).toBe(true);
    expect(welcome10.shippingCost).toBe(0);
    expect(welcome10.total).toBe(54);

    const save5Small = calculateCartTotals(
      [{ price: 3, quantity: 1 }],
      "SAVE5",
    );
    expect(save5Small.discount).toBe(3);
    expect(save5Small.total).toBeGreaterThanOrEqual(0);

    const vip20 = calculateCartTotals([{ price: 100, quantity: 1 }], "VIP20");
    expect(vip20.discount).toBe(20);
    expect(vip20.total).toBe(80);
  });

  it("gestiona apertura/cierre de drawer y limpieza de carrito", () => {
    useCartStore.getState().openDrawer();
    expect(useCartStore.getState().isDrawerOpen).toBe(true);
    useCartStore.getState().toggleDrawer();
    expect(useCartStore.getState().isDrawerOpen).toBe(false);
    useCartStore.getState().openDrawer();
    useCartStore.getState().closeDrawer();
    expect(useCartStore.getState().isDrawerOpen).toBe(false);
  });
});
