import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PokeVerseRoutes } from "@/app/App";
import { createAppQueryClient, POKEAPI_BASE_URL } from "@/shared";
import { server } from "./setup";

function renderPokeVerse(initialEntry = "/") {
  const queryClient = createAppQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <PokeVerseRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PokeVerse — Flujos UI completos con Testing Library y MSW", { timeout: 15_000 }, () => {
  it("muestra Pokédex + banner de tipos potenciados por clima y filtra en un clic", async () => {
    const user = userEvent.setup();
    renderPokeVerse("/");

    // Espera a que carguen tanto Pokédex como clima (Open-Meteo clear -> Fuego, Planta, Tierra)
    expect(await screen.findByText("Bulbasaur")).toBeInTheDocument();
    expect(await screen.findByText("Pikachu")).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: /Filtrar potenciados/i }),
    ).toBeInTheDocument();

    // Un clic en "Filtrar potenciados" filtra por Fuego/Planta/Tierra (deja Bulbasaur y Charmander, oculta Pikachu)
    await user.click(screen.getByRole("button", { name: /Filtrar potenciados/i }));

    await waitFor(() => {
      expect(screen.queryByText("Pikachu")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Bulbasaur")).toBeInTheDocument();
    expect(screen.getByText("Charmander")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Quitar filtro de clima/i }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("muestra el detalle Pokémon con barras de stats scaleX y permite coleccionar", async () => {
    const user = userEvent.setup();
    renderPokeVerse("/pokemon/25");

    expect(await screen.findByRole("heading", { name: "Pikachu" })).toBeInTheDocument();
    expect(screen.getByTestId("stat-bar-speed")).toBeInTheDocument();
    expect(screen.getByText("90 / 255")).toBeInTheDocument();

    const collectButton = screen.getByRole("button", {
      name: /Añadir a Pikachu a tu colección/i,
    });
    expect(collectButton).toHaveAttribute("aria-pressed", "false");

    await user.click(collectButton);

    expect(
      screen.getByRole("button", { name: /Quitar a Pikachu de tu colección/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("1 coleccionables guardados")).toHaveTextContent("1");
  });

  it("explora Rick and Morty, trata 404 como estado vacío y permite ver detalle con episodios", async () => {
    const user = userEvent.setup();
    renderPokeVerse("/multiverse");

    expect(await screen.findByText("Rick Sanchez")).toBeInTheDocument();
    expect(screen.getByText("Armothy")).toBeInTheDocument();

    // Búsqueda sin resultados (404) -> EmptyState amigable, NO ErrorState
    const searchInput = screen.getByLabelText(/Buscar personaje por nombre/i);
    await user.type(searchInput, "zzzz-no-existe");

    expect(
      await screen.findByText("Sin personajes coincidentes"),
    ).toBeInTheDocument();

    const clearButtons = screen.getAllByRole("button", { name: "Limpiar filtros" });
    await user.click(clearButtons[0]!);
    expect(await screen.findByText("Rick Sanchez")).toBeInTheDocument();

    // Navegar al detalle de Rick Sanchez
    await user.click(screen.getByRole("link", { name: "Rick Sanchez" }));
    expect(await screen.findByText("Earth (C-137)")).toBeInTheDocument();
    expect(await screen.findByText("Pilot")).toBeInTheDocument();
    expect(screen.getByText("S01E01")).toBeInTheDocument();
  });

  it("guarda Pokémon #25 y Personaje #25 sin colisión y los gestiona en /collection", async () => {
    const user = userEvent.setup();
    renderPokeVerse("/");

    expect(await screen.findByText("Pikachu")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Añadir a Pikachu a tu colección/i }),
    );

    await user.click(screen.getByRole("link", { name: /Multiverso/i }));
    expect(await screen.findByText("Armothy")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Añadir a Armothy a tu colección/i }),
    );

    expect(screen.getByLabelText("2 coleccionables guardados")).toHaveTextContent("2");

    await user.click(screen.getByRole("link", { name: /Colección/i }));
    expect(await screen.findByRole("heading", { name: "Mi Colección" })).toBeInTheDocument();
    expect(screen.getByText("Pikachu")).toBeInTheDocument();
    expect(screen.getByText("Armothy")).toBeInTheDocument();

    // Filtrar solo Pokémon
    await user.click(screen.getByRole("button", { name: /Pokémon/i }));
    expect(screen.getByText("Pikachu")).toBeInTheDocument();
    expect(screen.queryByText("Armothy")).not.toBeInTheDocument();

    // Quitar Pikachu
    await user.click(
      screen.getByRole("button", { name: /Quitar a Pikachu de tu colección/i }),
    );
    expect(
      screen.getByText("No hay coleccionables en esta categoría"),
    ).toBeInTheDocument();
  });

  it("muestra aviso no bloqueante de respaldo offline cuando PokéAPI falla", async () => {
    server.use(
      http.get(`${POKEAPI_BASE_URL}/pokemon`, () => HttpResponse.error()),
      http.get(`${POKEAPI_BASE_URL}/pokemon/:idOrName`, () => HttpResponse.error()),
    );

    renderPokeVerse("/");

    expect(
      await screen.findByText(/Modo respaldo offline activo/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Bulbasaur")).toBeInTheDocument();
    expect(screen.getByText("Mewtwo")).toBeInTheDocument();
  });

  it("renderiza página 404 para rutas desconocidas", async () => {
    renderPokeVerse("/ruta-inexistente");
    expect(await screen.findByText(/Dimensión no encontrada/i)).toBeInTheDocument();
  });
});
