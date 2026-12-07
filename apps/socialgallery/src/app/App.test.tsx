import { QueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { App } from "./App";

const createTestClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

describe("app/App — integración de rutas y contador de favoritos", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFavoritesStore.getState().clearFavorites();
    window.history.pushState({}, "", import.meta.env.BASE_URL);
  });

  it("navega entre Directorio, Galería, Favoritos y actualiza el contador del header", async () => {
    const user = userEvent.setup();
    render(<App queryClient={createTestClient()} />);

    expect(
      await screen.findByRole("heading", { name: /Directorio Social & Clima Simulado/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Galería" }));

    expect(
      await screen.findByRole("heading", { name: /Carrusel Fotográfico & Galería Visual/i }),
    ).toBeInTheDocument();

    const favCatButton = await screen.findByRole("button", {
      name: /Agregar Gato #1 a favoritos/i,
    });
    await user.click(favCatButton);

    expect(screen.getByLabelText("1 favoritos guardados")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /Favoritos/i }));
    expect(
      await screen.findByRole("heading", { name: "Mis Favoritos" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Gato #1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Limpiar favoritos/i }));
    expect(
      await screen.findByText("Todavía no tienes favoritos"),
    ).toBeInTheDocument();
  });

  it("renderiza la página 404 para rutas inexistentes", async () => {
    window.history.pushState({}, "", `${import.meta.env.BASE_URL}ruta-desconocida`);
    render(<App queryClient={createTestClient()} />);

    expect(
      await screen.findByRole("heading", { name: /Página no encontrada \(404\)/i }),
    ).toBeInTheDocument();
  });
});
