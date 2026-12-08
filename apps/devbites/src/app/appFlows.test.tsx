import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { MOCK_OPEN_METEO_RAINY, MOCK_RECIPE_DETAIL_52893 } from "@/test/handlers";
import { renderWithProviders } from "@/test/renderWithProviders";
import { server } from "@/test/server";
import { DevBitesRouterContent } from "./App";

describe("DevBites — flujos principales de páginas e integración MSW", () => {
  it("carga clima de Lima sin invocar geolocalización, consulta @octocat, guarda favoritos y muestra /favorites", async () => {
    const getCurrentPositionSpy = vi.fn();
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition: getCurrentPositionSpy },
    });

    const user = userEvent.setup();
    renderWithProviders(<DevBitesRouterContent />, { initialEntries: ["/"] });

    // Clima inicial cálido de Lima (26 °C) -> maridaje fresco y cero geolocalización automática
    expect(await screen.findByText("Fresco y ligero")).toBeInTheDocument();
    expect(getCurrentPositionSpy).not.toHaveBeenCalled();

    // Catálogo inicial en categoría Dessert
    expect(
      await screen.findByText("Apple & Blackberry Crumble"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dessert" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Consultar el perfil @octocat -> Bento Grid + repositorios
    await user.type(screen.getByLabelText(/Buscar desarrollador/i), "octocat");
    await user.click(screen.getByRole("button", { name: /Consultar perfil/i }));
    expect(await screen.findByText("The Octocat")).toBeInTheDocument();
    expect(await screen.findByText("Hello-World")).toBeInTheDocument();

    // Agregar favorito y comprobar badge en la navegación
    const favButton = screen.getByRole("button", {
      name: /Agregar Apple & Blackberry Crumble a favoritos/i,
    });
    await user.click(favButton);

    const favNavLink = screen.getByRole("link", {
      name: /Favoritos: 1 recetas guardadas/i,
    });
    expect(favNavLink).toBeInTheDocument();

    // Recomendar postre como @octocat
    const recommendButtons = screen.getAllByRole("button", {
      name: /Recomendar como @octocat/i,
    });
    await user.click(recommendButtons[0]!);
    await user.type(
      screen.getByLabelText(/Nota breve/i),
      "Postre oficial del viernes",
    );
    await user.click(
      screen.getByRole("button", { name: /Guardar recomendación/i }),
    );
    expect(
      await screen.findByText(/Recomendación guardada para @octocat/i),
    ).toBeInTheDocument();

    // Navegar a /favorites y comprobar ambas secciones
    await user.click(favNavLink);
    expect(
      await screen.findByRole("heading", { name: /Favoritos y recomendaciones/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Postre oficial del viernes/i)).toBeInTheDocument();

    // Quitar recomendación
    await user.click(
      screen.getByRole("button", {
        name: /Quitar Apple & Blackberry Crumble de las recomendaciones de @octocat/i,
      }),
    );
    expect(
      screen.queryByText(/Postre oficial del viernes/i),
    ).not.toBeInTheDocument();
  });

  it("muestra aviso claro ante rate-limit de GitHub y bloquea usernames inválidos en cliente", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DevBitesRouterContent />, { initialEntries: ["/"] });

    const searchInput = screen.getByLabelText(/Buscar desarrollador en GitHub/i);

    // Formato inválido bloqueado en cliente
    await user.type(searchInput, "-usuario--invalido");
    await user.click(screen.getByRole("button", { name: /Consultar perfil/i }));
    expect(searchInput).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(/Usuario inválido/i);

    // Limpiar y consultar usuario que dispara rate-limit 403 con cabecera reset
    await user.click(
      screen.getByRole("button", { name: /Limpiar búsqueda de desarrollador/i }),
    );
    await user.type(searchInput, "ratelimited");
    await user.click(screen.getByRole("button", { name: /Consultar perfil/i }));

    expect(
      await screen.findByText(/Límite temporal de consultas alcanzado/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Reinicio estimado:/i)).toBeInTheDocument();
  });

  it("muestra perfil reconfortante cuando Open-Meteo devuelve lluvia", async () => {
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () =>
        HttpResponse.json(MOCK_OPEN_METEO_RAINY),
      ),
    );

    renderWithProviders(<DevBitesRouterContent />, { initialEntries: ["/"] });

    expect(
      await screen.findByText("Horneado y reconfortante"),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: /Buscar “chocolate”/i }),
    ).toBeInTheDocument();
  });

  it("renderiza /recipe/:id con checklist interactiva de ingredientes y enlace seguro", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DevBitesRouterContent />, {
      initialEntries: ["/recipe/52893"],
    });

    expect(
      await screen.findByRole("heading", { name: "Apple & Blackberry Crumble" }),
    ).toBeInTheDocument();
    expect(screen.getByText("0 de 4 ingredientes listos")).toBeInTheDocument();

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(4);

    await user.click(checkboxes[0]!);
    await user.click(checkboxes[1]!);

    expect(screen.getByText("2 de 4 ingredientes listos")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );

    await user.click(
      screen.getByRole("button", { name: /Reiniciar checklist de ingredientes/i }),
    );
    expect(screen.getByText("0 de 4 ingredientes listos")).toBeInTheDocument();

    const sourceLink = screen.getByRole("link", { name: /Ver fuente original/i });
    expect(sourceLink).toHaveAttribute(
      "href",
      MOCK_RECIPE_DETAIL_52893.strSource,
    );
    expect(sourceLink).toHaveAttribute("target", "_blank");
    expect(sourceLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("omite enlaces externos inseguros en /recipe/:id y muestra 404 en rutas desconocidas", async () => {
    server.use(
      http.get("https://www.themealdb.com/api/json/v1/1/lookup.php", () =>
        HttpResponse.json({
          meals: [
            {
              ...MOCK_RECIPE_DETAIL_52893,
              strSource: "javascript:alert(1)",
              strYoutube: "",
            },
          ],
        }),
      ),
    );

    renderWithProviders(<DevBitesRouterContent />, {
      initialEntries: ["/recipe/52893"],
    });

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Apple & Blackberry Crumble" }),
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByRole("link", { name: /Ver fuente original/i }),
    ).not.toBeInTheDocument();

    renderWithProviders(<DevBitesRouterContent />, {
      initialEntries: ["/ruta-que-no-existe"],
    });
    expect(
      screen.getByRole("heading", { name: /Página no encontrada/i }),
    ).toBeInTheDocument();
  });
});
