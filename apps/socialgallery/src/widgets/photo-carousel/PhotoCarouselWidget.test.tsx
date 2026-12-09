import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { PhotoCarouselWidget } from "./PhotoCarouselWidget";

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
};

describe("widgets — PhotoCarouselWidget (navegación por teclado + favoritos)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFavoritesStore.getState().clearFavorites();
  });

  it("soporta navegación por teclado ArrowRight, ArrowLeft, Home, End y miniaturas", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PhotoCarouselWidget />);

    expect(
      await screen.findByText(/Foto 1 de 12 — Autor: Fotógrafo 1/i),
    ).toBeInTheDocument();

    const carouselRegion = screen.getByRole("region", {
      name: "Galería fotográfica destacada",
    });
    carouselRegion.focus();

    await user.keyboard("{ArrowRight}");
    expect(
      screen.getByText(/Foto 2 de 12 — Autor: Fotógrafo 2/i),
    ).toBeInTheDocument();

    await user.keyboard("{End}");
    expect(
      screen.getByText(/Foto 12 de 12 — Autor: Fotógrafo 12/i),
    ).toBeInTheDocument();

    // Envolver de la última a la primera con ArrowRight
    await user.keyboard("{ArrowRight}");
    expect(
      screen.getByText(/Foto 1 de 12 — Autor: Fotógrafo 1/i),
    ).toBeInTheDocument();

    // Envolver de la primera a la última con ArrowLeft
    await user.keyboard("{ArrowLeft}");
    expect(
      screen.getByText(/Foto 12 de 12 — Autor: Fotógrafo 12/i),
    ).toBeInTheDocument();

    await user.keyboard("{Home}");
    expect(
      screen.getByText(/Foto 1 de 12 — Autor: Fotógrafo 1/i),
    ).toBeInTheDocument();

    // Selección directa desde miniatura #7
    const thumb7 = screen.getByRole("button", { name: "Ir a foto 7 de 12" });
    await user.click(thumb7);
    expect(thumb7).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByText(/Foto 7 de 12 — Autor: Fotógrafo 7/i),
    ).toBeInTheDocument();

    // Guardar en favoritos desde el carrusel
    const favButton = screen.getByRole("button", {
      name: /Agregar fotografía de Fotógrafo 7 a favoritos/i,
    });
    await user.click(favButton);
    expect(useFavoritesStore.getState().items).toHaveLength(1);
    expect(useFavoritesStore.getState().items[0]?.id).toBe("picsum:16");
  });
});
