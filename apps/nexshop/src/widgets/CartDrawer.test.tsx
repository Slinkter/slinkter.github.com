import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/features/cart";
import { CartDrawer } from "./CartDrawer";

/** Botón externo que abre el carrito; sirve como elemento que tenía el foco antes de abrir. */
function DrawerHarness() {
  const openDrawer = useCartStore((state) => state.openDrawer);
  return (
    <>
      <button type="button" onClick={openDrawer}>
        Abrir carrito de prueba
      </button>
      <CartDrawer />
    </>
  );
}

function renderDrawer() {
  return render(
    <MemoryRouter>
      <DrawerHarness />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useCartStore.setState({
    items: [
      {
        productId: "test-product",
        title: "Producto de prueba",
        price: 25,
        thumbnail: "",
        stock: 5,
        quantity: 1,
      },
    ],
    couponCode: null,
    isDrawerOpen: false,
    lastAnnouncement: "",
  });
});

describe("CartDrawer accesibilidad (WCAG 2.2 AA)", () => {
  it("no renderiza role=dialog cuando el carrito está cerrado", () => {
    renderDrawer();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("al abrir, el foco entra en el botón de cierre dentro del diálogo", async () => {
    const user = userEvent.setup();
    renderDrawer();

    await user.click(
      screen.getByRole("button", { name: "Abrir carrito de prueba" }),
    );

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("button", { name: "Cerrar carrito" }),
    ).toHaveFocus();
  });

  it("Tab desde el último elemento vuelve al primero y Shift+Tab desde el primero va al último", async () => {
    const user = userEvent.setup();
    renderDrawer();

    await user.click(
      screen.getByRole("button", { name: "Abrir carrito de prueba" }),
    );
    const dialog = await screen.findByRole("dialog");

    const first = within(dialog).getByRole("button", { name: "Cerrar carrito" });
    const last = within(dialog).getByRole("button", { name: "Ir al checkout" });

    // Último elemento enfocable -> Tab debe volver al primero
    act(() => {
      last.focus();
    });
    expect(last).toHaveFocus();
    await user.tab();
    expect(first).toHaveFocus();

    // Primer elemento enfocable -> Shift+Tab debe ir al último
    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  it("Escape cierra el diálogo y devuelve el foco al elemento que lo tenía antes de abrir", async () => {
    const user = userEvent.setup();
    renderDrawer();

    const trigger = screen.getByRole("button", {
      name: "Abrir carrito de prueba",
    });
    await user.click(trigger);
    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(useCartStore.getState().isDrawerOpen).toBe(false);
    expect(trigger).toHaveFocus();
  });
});
