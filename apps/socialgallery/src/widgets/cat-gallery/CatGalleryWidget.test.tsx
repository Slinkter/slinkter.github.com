import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { server } from "@/test/setup";
import { CatGalleryWidget } from "./CatGalleryWidget";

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

describe("widgets — CatGalleryWidget (keyless, favoritos y fallback rate-limit)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFavoritesStore.getState().clearFavorites();
  });

  it("carga 8 gatos en modo demo local y permite alternar favoritos", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CatGalleryWidget />);

    expect(await screen.findByText("Gato #1")).toBeInTheDocument();
    expect(screen.getByText(/Modo demo local/i)).toBeInTheDocument();

    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);

    const favButton = screen.getByRole("button", {
      name: /Agregar Gato #1 a favoritos/i,
    });
    await user.click(favButton);

    expect(
      screen.getByRole("button", { name: /Quitar Gato #1 de favoritos/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(useFavoritesStore.getState().items).toHaveLength(1);
  });

  it("muestra tarjetas de respaldo y aviso no bloqueante cuando TheCatAPI devuelve 429", async () => {
    server.use(
      http.get("https://api.thecatapi.com/v1/images/search", () =>
        new HttpResponse(null, { status: 429 }),
      ),
    );

    renderWithProviders(<CatGalleryWidget />);

    expect(await screen.findByText(/límite temporal/i)).toBeInTheDocument();
    expect(screen.getByText("Gato demo #1")).toBeInTheDocument();
  });
});
