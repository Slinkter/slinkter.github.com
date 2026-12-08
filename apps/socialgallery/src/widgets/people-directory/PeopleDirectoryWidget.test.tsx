import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MOCK_POSTS_BY_USER } from "@/test/handlers";
import { server } from "@/test/setup";
import { PeopleDirectoryWidget } from "./PeopleDirectoryWidget";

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
