import { describe, expect, it } from "vitest";
import { ORDERS_STORAGE_KEY, useOrderStore } from "./model/orderStore";
import {
  canTransitionOrderStatus,
  getOrderStatusLabel,
  getOrderStatusTone,
} from "./model/schema";
import type { Order } from "./model/types";

function buildOrder(overrides?: Partial<Order>): Order {
  return {
    id: "NX-TEST-001",
    createdAt: "2026-06-15T15:00:00.000Z",
    status: "pending",
    items: [
      {
        productId: "dj-1",
        title: "Gafas Solares Polaris UV400",
        price: 45,
        quantity: 2,
        thumbnail:
          "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
      },
    ],
    subtotal: 90,
    discount: 9,
    couponCode: "WELCOME10",
    shippingCost: 0,
    total: 81,
    shippingAddress: {
      fullName: "Ana Torres",
      email: "ana@ejemplo.com",
      address: "Av. Larco 450",
      city: "Lima",
      postalCode: "15074",
    },
    paymentMethod: "card",
    cardLast4: "0366",
    weatherDeliveryNote: "Envío estándar rápido disponible (24–48 h)",
    mode: "sandbox",
    ...overrides,
  };
}

describe("orderStore y ciclo de estados", () => {
  it("valida transiciones permitidas pending -> confirmed -> shipped -> delivered / cancelled", () => {
    expect(canTransitionOrderStatus("pending", "confirmed")).toBe(true);
    expect(canTransitionOrderStatus("pending", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("pending", "delivered")).toBe(false);
    expect(canTransitionOrderStatus("confirmed", "shipped")).toBe(true);
    expect(canTransitionOrderStatus("confirmed", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "delivered")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "cancelled")).toBe(false);
    expect(canTransitionOrderStatus("delivered", "cancelled")).toBe(false);
  });

  it("persiste órdenes en nexshop-orders-v1 y permite avanzar estados válidos", () => {
    const saved = useOrderStore.getState().addOrder(buildOrder());
    expect(saved.id).toBe("NX-TEST-001");
    expect(useOrderStore.getState().getOrderById("NX-TEST-001")?.total).toBe(81);

    const rawStored = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    expect(rawStored).toContain("NX-TEST-001");

    const toConfirmed = useOrderStore
      .getState()
      .updateOrderStatus("NX-TEST-001", "confirmed");
    expect(toConfirmed.ok).toBe(true);

    const invalidJump = useOrderStore
      .getState()
      .updateOrderStatus("NX-TEST-001", "delivered");
    expect(invalidJump.ok).toBe(false);

    const toShipped = useOrderStore
      .getState()
      .updateOrderStatus("NX-TEST-001", "shipped");
    expect(toShipped.ok).toBe(true);

    const toDelivered = useOrderStore
      .getState()
      .updateOrderStatus("NX-TEST-001", "delivered");
    expect(toDelivered.ok).toBe(true);
    expect(
      useOrderStore.getState().getOrderById("NX-TEST-001")?.status,
    ).toBe("delivered");

    const missingOrder = useOrderStore
      .getState()
      .updateOrderStatus("NO-EXISTE", "confirmed");
    expect(missingOrder.ok).toBe(false);
  });

  it("retorna etiquetas y tonos semánticos correctos", () => {
    expect(getOrderStatusLabel("pending")).toBe("Pendiente");
    expect(getOrderStatusLabel("delivered")).toBe("Entregado");
    expect(getOrderStatusTone("cancelled")).toBe("danger");
    expect(getOrderStatusTone("delivered")).toBe("success");
  });
});
