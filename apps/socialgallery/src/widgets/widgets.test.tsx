import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { useFavoritesStore } from "@/features/gallery-favorites";
import { MOCK_POSTS_BY_USER } from "@/test/handlers";
import { server } from "@/test/setup";
import { CatGalleryWidget } from "./CatGalleryWidget";
import { PeopleDirectoryWidget } from "./PeopleDirectoryWidget";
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

describe("widgets — PeopleDirectoryWidget (degradación elegante + búsqueda O(1))", () => {
  it("renderiza el perfil completo y degrada elegantemente si fallan las publicaciones", async () => {
    let failPosts = true;
    server.use(
      http.get("https://jsonplaceholder.typicode.com/posts", ({ request }) => {
        if (failPosts) {
          return new HttpResponse(null, { status: 500 });
        }
        const url = new URL(request.url);
        const userId = Number(url.searchParams.get("userId"));
        return HttpResponse.json(MOCK_POSTS_BY_USER[userId] ?? []);
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<PeopleDirectoryWidget selectedPersonId={1} />);

    // El perfil se carga completo aunque fallen las publicaciones
    expect(
      await screen.findByRole("heading", { name: "Leanne Graham" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sincere@april.biz")).toBeInTheDocument();
    expect(await screen.findByText(/19°C/i)).toBeInTheDocument();

    // Sección de publicaciones degradada con botón de reintento independiente
    expect(
      await screen.findByText(/No se pudieron cargar las publicaciones de Leanne Graham/i),
    ).toBeInTheDocument();

    failPosts = false;
    await user.click(
      screen.getByRole("button", { name: /Reintentar publicaciones/i }),
    );

    expect(
      await screen.findByText("Arquitectura modular en frontend"),
    ).toBeInTheDocument();
  });

  it("filtra personas al instante y salta en O(1) por username exacto", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PeopleDirectoryWidget />);

    expect(
      await screen.findByRole("heading", { name: "Leanne Graham" }),
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Buscar persona");
    await user.type(searchInput, "Karianne");

    expect(screen.getByText(/Coincidencia O\(1\)/i)).toBeInTheDocument();

    await user.keyboard("{Enter}");

    expect(
      await screen.findByRole("heading", { name: "Patricia Lebsack" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Búsquedas O(1) con Map"),
    ).toBeInTheDocument();
  });

  it("muestra estado específico cuando la persona no existe (404)", async () => {
    renderWithProviders(<PeopleDirectoryWidget selectedPersonId={9999} />);

    expect(
      await screen.findByRole("heading", { name: "Persona no encontrada" }),
    ).toBeInTheDocument();
  });
});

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
