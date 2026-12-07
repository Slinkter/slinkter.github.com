import { describe, expect, it } from "vitest";
import { useOrderStore } from "@/entities/order";
import { createSandboxProductRepository } from "@/entities/product";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminDashboardMetrics,
  toggleAdminProductActive,
  transitionAdminOrderStatus,
  updateAdminProduct,
} from "./model/adminActions";
import { resolveAdminAccess } from "./model/adminSession";

describe("resolveAdminAccess", () => {
  it("habilita modo Demo Sandbox etiquetado sin credenciales Firebase", () => {
    const sandbox = resolveAdminAccess("sandbox");
    expect(sandbox.allowed).toBe(true);
    expect(sandbox.badgeLabel).toMatch(/sandbox/i);
  });

  it("bloquea el acceso en modo Firebase sin Custom Claim admin verificado", () => {
    const firebaseGuest = resolveAdminAccess("firebase", false);
    expect(firebaseGuest.allowed).toBe(false);
    expect(firebaseGuest.noticeDescription).toMatch(/Custom Claim/i);

    const firebaseAdmin = resolveAdminAccess("firebase", true);
    expect(firebaseAdmin.allowed).toBe(true);
  });
});

describe("adminActions (CRUD inventario y transiciones de órdenes)", () => {
  it("rechaza URLs no HTTPS al crear o editar un producto", async () => {
    const repo = createSandboxProductRepository();

    const invalidCreate = await createAdminProduct(
      {
        title: "Producto Inseguro",
        description: "Descripción suficientemente extensa para probar URL.",
        price: 19.9,
        stock: 5,
        category: "beauty",
        thumbnail: "javascript:alert(1)",
      },
      repo,
    );

    expect(invalidCreate.ok).toBe(false);
    if (!invalidCreate.ok) {
      expect(invalidCreate.errors.thumbnail).toMatch(/https/i);
    }
  });

  it("ejecuta ciclo completo CRUD de inventario y métricas resumen", async () => {
    const repo = createSandboxProductRepository();

    const createdResult = await createAdminProduct(
      {
        title: "Paraguas Compacto Antiviento",
        description:
          "Estructura reforzada de fibra de vidrio resistente a lluvias intensas.",
        price: 29.5,
        stock: 4,
        category: "home-decoration",
        brand: "StormGuard",
        thumbnail:
          "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/thumbnail.webp",
      },
      repo,
    );

    expect(createdResult.ok).toBe(true);
    if (!createdResult.ok) return;

    const updatedResult = await updateAdminProduct(
      createdResult.product.id,
      { price: 34.0, stock: 3 },
      repo,
    );
    expect(updatedResult.ok).toBe(true);
    if (updatedResult.ok) {
      expect(updatedResult.product.price).toBe(34.0);
    }

    const toggled = await toggleAdminProductActive(
      createdResult.product.id,
      repo,
    );
    expect(toggled.active).toBe(false);

    const invalidUpdate = await updateAdminProduct(
      createdResult.product.id,
      { price: -5, thumbnail: "http://inseguro.test/img.jpg" },
      repo,
    );
    expect(invalidUpdate.ok).toBe(false);

    const missingUpdate = await updateAdminProduct(
      "id-no-existente",
      { price: 42 },
      repo,
    );
    expect(missingUpdate.ok).toBe(false);

    const allProducts = await repo.listProducts({ includeInactive: true });
    const metrics = getAdminDashboardMetrics(allProducts, [
      {
        id: "NX-KPI-1",
        createdAt: "2026-06-15T16:00:00.000Z",
        status: "confirmed",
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
        shippingAddress: {
          fullName: "Ana",
          email: "ana@ejemplo.com",
          address: "Av. Larco 100",
          city: "Lima",
          postalCode: "15074",
        },
        paymentMethod: "demo-transfer",
        cardLast4: null,
        weatherDeliveryNote: "Envío estándar",
        mode: "sandbox",
      },
    ]);
    expect(metrics.totalProducts).toBeGreaterThanOrEqual(6);
    expect(metrics.activeProducts).toBe(metrics.totalProducts - 1);
    expect(metrics.pendingOrders).toBe(1);
    expect(metrics.grossRevenue).toBe(51.99);

    await deleteAdminProduct(createdResult.product.id, repo);
    expect(await repo.getProductById(createdResult.product.id)).toBeNull();
  });

  it("actualiza estados de pedidos siguiendo transiciones válidas", () => {
    useOrderStore.getState().addOrder({
      id: "NX-ADMIN-1",
      createdAt: "2026-06-15T16:00:00.000Z",
      status: "pending",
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
      shippingAddress: {
        fullName: "Lucía Vega",
        email: "lucia@ejemplo.com",
        address: "Jr. Unión 120",
        city: "Lima",
        postalCode: "15001",
      },
      paymentMethod: "demo-transfer",
      cardLast4: null,
      weatherDeliveryNote: "Envío estándar",
      mode: "sandbox",
    });

    const step1 = transitionAdminOrderStatus("NX-ADMIN-1", "confirmed");
    expect(step1.ok).toBe(true);

    const step2 = transitionAdminOrderStatus("NX-ADMIN-1", "shipped");
    expect(step2.ok).toBe(true);

    const step3 = transitionAdminOrderStatus("NX-ADMIN-1", "delivered");
    expect(step3.ok).toBe(true);

    const invalidAfterFinal = transitionAdminOrderStatus(
      "NX-ADMIN-1",
      "cancelled",
    );
    expect(invalidAfterFinal.ok).toBe(false);
  });
});
