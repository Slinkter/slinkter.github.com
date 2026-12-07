import { describe, expect, it } from "vitest";
import { ORDERS_STORAGE_KEY, useOrderStore } from "@/entities/order";
import { createSandboxProductRepository } from "@/entities/product";
import { placeSimulatedOrder } from "./model/placeOrder";
import {
  extractLast4,
  validateCvc,
  validateExpiryMMYY,
  validateLuhn,
  type CheckoutFormValues,
} from "./model/validation";

const VALID_CARD_NUMBER = "4532 0151 1283 0366";

function buildValidForm(
  overrides?: Partial<CheckoutFormValues>,
): CheckoutFormValues {
  return {
    fullName: "Carlos Mendoza",
    email: "carlos@ejemplo.com",
    address: "Av. Pardo 320, Miraflores",
    city: "Lima",
    postalCode: "15074",
    paymentMethod: "card",
    cardHolder: "CARLOS MENDOZA",
    cardNumber: VALID_CARD_NUMBER,
    cardExpiry: "12/29",
    cardCvc: "456",
    ...overrides,
  };
}

describe("validadores de checkout (Luhn, MM/YY, CVC)", () => {
  it("valida números de tarjeta mediante el algoritmo de Luhn", () => {
    expect(validateLuhn(VALID_CARD_NUMBER)).toBe(true);
    expect(validateLuhn("4532015112830367")).toBe(false);
    expect(validateLuhn("0000 0000 0000 0000")).toBe(false);
    expect(validateLuhn("12345")).toBe(false);
  });

  it("valida fechas MM/YY vigentes y rechaza expiradas o mal formadas", () => {
    const ref = new Date(2026, 5, 15); // Junio 2026
    expect(validateExpiryMMYY("06/26", ref)).toBe(true);
    expect(validateExpiryMMYY("12/28", ref)).toBe(true);
    expect(validateExpiryMMYY("05/26", ref)).toBe(false);
    expect(validateExpiryMMYY("12/25", ref)).toBe(false);
    expect(validateExpiryMMYY("13/28", ref)).toBe(false);
    expect(validateExpiryMMYY("2028-12", ref)).toBe(false);
  });

  it("valida CVC de 3 o 4 dígitos y extrae únicamente los últimos 4 dígitos", () => {
    expect(validateCvc("123")).toBe(true);
    expect(validateCvc("1234")).toBe(true);
    expect(validateCvc("12")).toBe(false);
    expect(validateCvc("12345")).toBe(false);
    expect(validateCvc("abc")).toBe(false);
    expect(extractLast4(VALID_CARD_NUMBER)).toBe("0366");
  });
});

describe("placeSimulatedOrder", () => {
  it("rechaza formulario con tarjeta inválida, fecha vencida o CVC incorrecto", async () => {
    const result = await placeSimulatedOrder({
      form: buildValidForm({
        cardNumber: "4532 0151 1283 0367",
        cardExpiry: "01/20",
        cardCvc: "12",
      }),
      items: [
        {
          productId: "dj-1",
          title: "Gafas Solares Polaris UV400",
          price: 45,
          quantity: 1,
          thumbnail:
            "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
        },
      ],
      subtotal: 45,
      discount: 0,
      couponCode: null,
      shippingCost: 6.99,
      total: 51.99,
      weatherDeliveryNote: "Envío estándar rápido (24–48 h)",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.cardNumber).toMatch(/luhn/i);
      expect(result.errors.cardExpiry).toMatch(/mm\/yy/i);
      expect(result.errors.cardCvc).toMatch(/cvc/i);
    }
  });

  it("crea la orden en nexshop-orders-v1 sin persistir jamás el PAN ni el CVC y descuenta stock", async () => {
    const repository = createSandboxProductRepository();

    const result = await placeSimulatedOrder({
      form: buildValidForm(),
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
      weatherDeliveryNote: "Envío estándar rápido (24–48 h)",
      repository,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.order.cardLast4).toBe("0366");
    expect(result.order.status).toBe("pending");
    expect(useOrderStore.getState().orders).toHaveLength(1);

    const persistedRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY) ?? "";
    expect(persistedRaw).toContain("0366");
    expect(persistedRaw).not.toContain("4532015112830366");
    expect(persistedRaw).not.toContain("4532 0151 1283 0366");
    expect(persistedRaw).not.toContain("456");

    const updatedProduct = await repository.getProductById("dj-1");
    expect(updatedProduct?.stock).toBe(6);
  });

  it("permite pago con transferencia demo sin exigir tarjeta y rechaza carrito vacío", async () => {
    const emptyResult = await placeSimulatedOrder({
      form: buildValidForm({ paymentMethod: "demo-transfer" }),
      items: [],
      subtotal: 0,
      discount: 0,
      couponCode: null,
      shippingCost: 0,
      total: 0,
      weatherDeliveryNote: "Envío estándar",
    });
    expect(emptyResult.ok).toBe(false);

    const transferResult = await placeSimulatedOrder({
      form: buildValidForm({
        paymentMethod: "demo-transfer",
        cardHolder: "",
        cardNumber: "",
        cardExpiry: "",
        cardCvc: "",
      }),
      items: [
        {
          productId: "dj-2",
          title: "Perfume Cítrico Brisa 100ml",
          price: 62.5,
          quantity: 1,
          thumbnail:
            "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
        },
      ],
      subtotal: 62.5,
      discount: 0,
      couponCode: null,
      shippingCost: 0,
      total: 62.5,
      weatherDeliveryNote: "Envío estándar",
    });

    expect(transferResult.ok).toBe(true);
    if (transferResult.ok) {
      expect(transferResult.order.paymentMethod).toBe("demo-transfer");
      expect(transferResult.order.cardLast4).toBeNull();
    }
  });
});
