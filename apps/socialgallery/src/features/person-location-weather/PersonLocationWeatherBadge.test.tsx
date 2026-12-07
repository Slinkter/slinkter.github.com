import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { Person } from "@/entities/person";
import { MOCK_OPEN_METEO_RESPONSE, MOCK_USERS } from "@/test/handlers";
import { server } from "@/test/setup";
import { PersonLocationWeatherBadge } from "./ui/PersonLocationWeatherBadge";

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

describe("features/person-location-weather — PersonLocationWeatherBadge", () => {
  it("muestra ciudad, temperatura, condición climática en español y hora local", async () => {
    const queryClient = createTestQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <PersonLocationWeatherBadge person={MOCK_USERS[0]!} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/19°C/i)).toBeInTheDocument();
    expect(screen.getByText("Despejado")).toBeInTheDocument();
    expect(screen.getByText("Madrid, España")).toBeInTheDocument();
    // Verifica que aparece una hora con formato HH:MM
    expect(screen.getByText(/\d{1,2}:\d{2}/)).toBeInTheDocument();
  });

  it("evita llamar a Open-Meteo cuando una persona no mapeada tiene coordenadas fuera de rango", async () => {
    let weatherRequests = 0;
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () => {
        weatherRequests += 1;
        return HttpResponse.json(MOCK_OPEN_METEO_RESPONSE);
      }),
    );

    const invalidCoordsPerson: Person = {
      ...MOCK_USERS[0]!,
      id: 999,
      address: {
        ...MOCK_USERS[0]!.address,
        city: "Ciudad Inexistente",
        geo: { lat: "130.5", lng: "-240.2" },
      },
    };

    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <PersonLocationWeatherBadge person={invalidCoordsPerson} />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Ciudad Inexistente")).toBeInTheDocument();
    expect(screen.getByText("Ubicación sin clima en vivo")).toBeInTheDocument();

    await waitFor(() => {
      expect(weatherRequests).toBe(0);
    });
  });

  it("muestra fallback no bloqueante y permite reintentar cuando falla Open-Meteo", async () => {
    let shouldFail = true;
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () => {
        if (shouldFail) {
          return new HttpResponse(null, { status: 500 });
        }
        return HttpResponse.json(MOCK_OPEN_METEO_RESPONSE);
      }),
    );

    const user = userEvent.setup();
    const queryClient = createTestQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <PersonLocationWeatherBadge person={MOCK_USERS[0]!} />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText("Clima temporalmente no disponible"),
    ).toBeInTheDocument();

    shouldFail = false;
    await user.click(screen.getByRole("button", { name: /reintentar clima/i }));

    expect(await screen.findByText(/19°C/i)).toBeInTheDocument();
    expect(screen.getByText("Despejado")).toBeInTheDocument();
  });
});
