import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { createAppQueryClient } from "@/shared";
import { createMockOpenMeteoResponse } from "@/test/handlers";
import { server } from "@/test/setup";
import { NexShopRoutes } from "./App";

function renderApp(initialEntries: string[] = ["/"]) {
  const client = createAppQueryClient();
  client.setDefaultOptions({ queries: { retry: false } });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={initialEntries}>
        <NexShopRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("NexShop flujos completos UI", () => {
  it("renderiza catálogo, merchandising climático, filtros y drawer de carrito accesible con Escape", async () => {
    const user = userEvent.setup();
    renderApp(["/"]);

    // Espera carga de DummyJSON y banner de clima soleado
    expect(
      await screen.findByText(/Día soleado y cálido/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Modo Demo \(Sandbox\)/i),
    ).toBeInTheDocument();

    // Añadir producto al carrito desde catálogo
    const addButton = screen.getByRole("button", {
      name: /Añadir Gafas Solares Polaris UV400 al carrito/i,
    });
    await user.click(addButton);

    // Abrir carrito y verificar contenido + cupón
    await user.click(
      screen.getByRole("button", { name: /Abrir carrito de compras/i }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: /Tu carrito \(1\)/i,
    });

    await user.type(
      within(dialog).getByLabelText(/Cupón de descuento/i),
      "WELCOME10",
    );
    await user.click(within(dialog).getByRole("button", { name: /Aplicar/i }));
    expect(within(dialog).getByText("WELCOME10")).toBeInTheDocument();

    // Cerrar con tecla Escape
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("muestra aviso climático de lluvia en checkout, valida formulario y registra pedido en /orders", async () => {
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () =>
        HttpResponse.json(
          createMockOpenMeteoResponse({ weatherCode: 63, temperature: 16 }),
        ),
      ),
    );

    const user = userEvent.setup();
    renderApp(["/"]);

    const addButton = await screen.findByRole("button", {
      name: /Añadir Perfume Cítrico Brisa 100ml al carrito/i,
    });
    await user.click(addButton);

    await user.click(
      screen.getByRole("button", { name: /Abrir carrito de compras/i }),
    );
    await user.click(
      await screen.findByRole("button", { name: /Ir al checkout/i }),
    );

    // Espera a que cargue la vista diferida de Checkout y muestra aviso de demora por lluvia
    expect(
      await screen.findByRole("heading", { name: /Checkout simulado/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Posible demora de 24 h por clima/i),
    ).toBeInTheDocument();

    // Enviar vacío muestra errores de validación
    await user.click(
      screen.getByRole("button", { name: /Confirmar pedido simulado/i }),
    );
    expect(
      await screen.findByText(/Ingresa tu nombre completo/i),
    ).toBeInTheDocument();

    // Completar formulario válido con tarjeta Luhn
    await user.type(screen.getByLabelText(/Nombre completo/i), "Sofía Rojas");
    await user.type(
      screen.getByLabelText(/Correo electrónico/i),
      "sofia@ejemplo.com",
    );
    await user.type(
      screen.getByLabelText(/Dirección de entrega/i),
      "Av. Arequipa 1200",
    );
    await user.type(screen.getByLabelText(/Ciudad/i), "Lima");
    await user.type(screen.getByLabelText(/Código postal/i), "15046");
    await user.type(
      screen.getByLabelText(/Nombre en la tarjeta/i),
      "SOFIA ROJAS",
    );
    await user.type(
      screen.getByLabelText(/Número de tarjeta de prueba/i),
      "4532 0151 1283 0366",
    );
    await user.type(screen.getByLabelText(/Expiración \(MM\/YY\)/i), "12/29");
    await user.type(screen.getByLabelText(/^CVC$/i), "789");

    await user.click(
      screen.getByRole("button", { name: /Confirmar pedido simulado/i }),
    );

    expect(
      await screen.findByText(/¡Pedido registrado con éxito!/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/•••• 0366/i)).toBeInTheDocument();

    // Ir a historial de pedidos y verificar orden persistida
    await user.click(screen.getByRole("link", { name: /Ver mis pedidos/i }));
    expect(await screen.findByText(/Sofía Rojas/i)).toBeInTheDocument();
  });

  it("permite crear un producto validado con Zod en /admin y actualizar su estado", async () => {
    const user = userEvent.setup();
    renderApp(["/admin"]);

    expect(
      await screen.findByText(/Modo Demo Sandbox activo/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Nuevo producto/i }));
    const modal = await screen.findByRole("dialog", {
      name: /Nuevo producto/i,
    });

    await user.type(
      within(modal).getByLabelText(/Título/i),
      "Termo Acero Térmico 750ml",
    );
    await user.type(
      within(modal).getByLabelText(/Descripción/i),
      "Conserva bebidas calientes 12 horas y frías 24 horas.",
    );
    await user.type(within(modal).getByLabelText(/Precio/i), "38.5");
    await user.clear(within(modal).getByLabelText(/Stock/i));
    await user.type(within(modal).getByLabelText(/Stock/i), "15");
    await user.type(
      within(modal).getByLabelText(/URL de imagen/i),
      "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp",
    );

    await user.click(
      within(modal).getByRole("button", { name: /Crear producto/i }),
    );

    expect(
      await screen.findByText(/Producto "Termo Acero Térmico 750ml" creado/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("cell", { name: /Termo Acero Térmico 750ml/i }),
    ).toBeInTheDocument();
  });
});
