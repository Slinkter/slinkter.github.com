import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_LIMA_LOCATION,
  type VisitorWeatherState,
  type WeatherSnapshot,
} from "@portfolio/weather";
import type { RecipeSummary } from "@/entities/recipe";
import {
  getDessertPairingForWeather,
  pickWeatherSuggestedRecipe,
  WeatherDessertBanner,
} from "./index";

const RECIPES: RecipeSummary[] = [
  {
    id: "1",
    title: "Chocolate Gateau",
    thumbnail: "https://example.com/choco.jpg",
    category: "Dessert",
  },
  {
    id: "2",
    title: "Lemon Cheesecake",
    thumbnail: "https://example.com/cheese.jpg",
    category: "Dessert",
  },
];

const makeWeather = (
  overrides: Partial<WeatherSnapshot>,
): WeatherSnapshot => ({
  location: DEFAULT_LIMA_LOCATION,
  temperatureC: 26,
  apparentTemperatureC: 27,
  humidityPercent: 65,
  windSpeedKmh: 12,
  weatherCode: 0,
  condition: "clear",
  conditionLabel: "Despejado",
  isDay: true,
  localTimeLabel: "14:00",
  timezone: "America/Lima",
  hourly: [],
  ...overrides,
});

const makeState = (
  overrides: Partial<VisitorWeatherState>,
): VisitorWeatherState => ({
  weather: makeWeather({}),
  isLoading: false,
  isError: false,
  isFetching: false,
  refetch: vi.fn().mockResolvedValue(undefined),
  location: DEFAULT_LIMA_LOCATION,
  geoStatus: "idle",
  geoMessage: null,
  requestUserLocation: vi.fn(),
  resetToDefault: vi.fn(),
  ...overrides,
});

describe("features/weather-pairing — lógica pura de maridaje", () => {
  it("sugiere postres frescos con >= 23 °C y cielo despejado", () => {
    const profile = getDessertPairingForWeather(
      makeWeather({ temperatureC: 26, condition: "clear" }),
    );
    expect(profile.mode).toBe("fresh");
    expect(profile.badgeLabel).toBe("Fresco y ligero");
    expect(profile.suggestedQueries).toEqual(["ice cream", "cheesecake"]);

    const picked = pickWeatherSuggestedRecipe(RECIPES, profile);
    expect(picked?.title).toBe("Lemon Cheesecake");
  });

  it("sugiere postres horneados/reconfortantes con < 23 °C o lluvia/tormenta", () => {
    const cold = getDessertPairingForWeather(
      makeWeather({
        temperatureC: 17,
        condition: "cloudy",
        conditionLabel: "Nublado",
      }),
    );
    expect(cold.mode).toBe("cozy");
    expect(cold.suggestedQueries).toEqual(["chocolate", "cake"]);

    const warmRain = getDessertPairingForWeather(
      makeWeather({
        temperatureC: 25,
        condition: "rain",
        conditionLabel: "Lluvia moderada",
      }),
    );
    expect(warmRain.mode).toBe("cozy");
    expect(warmRain.badgeLabel).toBe("Horneado y reconfortante");

    const storm = getDessertPairingForWeather(
      makeWeather({
        temperatureC: 27,
        condition: "storm",
        conditionLabel: "Tormenta eléctrica",
      }),
    );
    expect(storm.mode).toBe("cozy");

    const picked = pickWeatherSuggestedRecipe(RECIPES, warmRain);
    expect(picked?.title).toBe("Chocolate Gateau");
  });

  it("aplica fallback determinista si ninguna palabra clave coincide y null si no hay recetas", () => {
    const freshProfile = getDessertPairingForWeather(
      makeWeather({ temperatureC: 28, condition: "clear" }),
    );
    const cozyProfile = getDessertPairingForWeather(
      makeWeather({ temperatureC: 15, condition: "rain" }),
    );

    const genericRecipes: RecipeSummary[] = [
      { id: "a", title: "Postre Alfa", thumbnail: "", category: "Dessert" },
      { id: "b", title: "Postre Beta", thumbnail: "", category: "Dessert" },
    ];

    expect(pickWeatherSuggestedRecipe([], freshProfile)).toBeNull();
    expect(pickWeatherSuggestedRecipe(genericRecipes, freshProfile)?.id).toBe(
      "a",
    );
    expect(pickWeatherSuggestedRecipe(genericRecipes, cozyProfile)?.id).toBe(
      "b",
    );
  });

  it("renderiza WeatherDessertBanner en clima cálido, error y permite disparar búsqueda sugerida", async () => {
    const user = userEvent.setup();
    const onSelectQuery = vi.fn();

    render(
      <MemoryRouter>
        <WeatherDessertBanner
          weatherState={makeState({})}
          desserts={RECIPES}
          onSelectQuery={onSelectQuery}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Fresco y ligero")).toBeInTheDocument();
    expect(screen.getByText("Lemon Cheesecake")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Buscar “cheesecake”/i }),
    );
    expect(onSelectQuery).toHaveBeenCalledWith("cheesecake");
  });

  it("degrada elegantemente cuando el clima falla sin bloquear la sugerencia", () => {
    render(
      <MemoryRouter>
        <WeatherDessertBanner
          weatherState={makeState({ weather: undefined, isError: true })}
          desserts={RECIPES}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/El clima no está disponible en este momento/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Chocolate Gateau")).toBeInTheDocument();
  });
});
