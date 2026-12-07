import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { isAppError } from "@portfolio/shared";
import {
  DEFAULT_LIMA_LOCATION,
  WeatherWidget,
  createOpenMeteoRepository,
  formatLocalTimeLabel,
  mapWmoCode,
  sanitizeCoordinates,
  useVisitorWeather,
} from "./index";

interface MockForecastOptions {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  currentTime?: string;
  temperature?: number;
  apparentTemperature?: number;
  humidity?: number;
  windSpeed?: number;
  weatherCode?: number;
  isDay?: 0 | 1;
}

const buildHourlyTimes = (startDate: string): string[] => {
  const times: string[] = [];
  for (let hour = 0; hour < 24; hour += 1) {
    times.push(`${startDate}T${String(hour).padStart(2, "0")}:00`);
  }
  return times;
};

const createMockOpenMeteoPayload = (options: MockForecastOptions = {}) => {
  const dayOne = buildHourlyTimes("2026-12-07");
  const dayTwo = buildHourlyTimes("2026-12-08");
  const times = [...dayOne, ...dayTwo];
  const hourlyCodes = [0, 2, 45, 61, 71, 95, 3, 1];

  return {
    latitude: options.latitude ?? DEFAULT_LIMA_LOCATION.latitude,
    longitude: options.longitude ?? DEFAULT_LIMA_LOCATION.longitude,
    timezone: options.timezone ?? "America/Lima",
    current: {
      time: options.currentTime ?? "2026-12-07T15:00",
      temperature_2m: options.temperature ?? 22.4,
      apparent_temperature: options.apparentTemperature ?? 23.1,
      relative_humidity_2m: options.humidity ?? 74,
      wind_speed_10m: options.windSpeed ?? 14.2,
      weather_code: options.weatherCode ?? 2,
      is_day: options.isDay ?? 1,
    },
    hourly: {
      time: times,
      temperature_2m: times.map((_, index) => 18 + (index % 8)),
      weather_code: times.map((_, index) => hourlyCodes[index % hourlyCodes.length] ?? 0),
      precipitation_probability: times.map((_, index) =>
        index === 16 ? null : (index % 5) * 15,
      ),
    },
  };
};

const OPEN_METEO_ENDPOINT = "https://api.open-meteo.com/v1/forecast";

const server = setupServer(
  http.get(OPEN_METEO_ENDPOINT, ({ request }) => {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("latitude"));
    const lng = Number(url.searchParams.get("longitude"));

    if (Math.abs(lat - 40.4168) < 0.01 && Math.abs(lng - -3.7038) < 0.01) {
      return HttpResponse.json(
        createMockOpenMeteoPayload({
          latitude: 40.4168,
          longitude: -3.7038,
          timezone: "Europe/Madrid",
          temperature: 11.2,
          apparentTemperature: 9.8,
          humidity: 58,
          windSpeed: 38.4,
          weatherCode: 0,
          isDay: 0,
        }),
      );
    }

    return HttpResponse.json(createMockOpenMeteoPayload());
  }),
);

const originalGeolocationDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  "geolocation",
);

const setMockGeolocation = (geolocation: Partial<Geolocation> | undefined) => {
  Object.defineProperty(navigator, "geolocation", {
    value: geolocation,
    configurable: true,
    writable: true,
  });
};

const restoreGeolocation = () => {
  if (originalGeolocationDescriptor) {
    Object.defineProperty(navigator, "geolocation", originalGeolocationDescriptor);
  } else {
    Object.defineProperty(navigator, "geolocation", {
      value: undefined,
      configurable: true,
      writable: true,
    });
  }
};

const createPosition = (latitude: number, longitude: number): GeolocationPosition => ({
  coords: {
    latitude,
    longitude,
    accuracy: 25,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
    toJSON() {
      return { latitude, longitude };
    },
  },
  timestamp: Date.now(),
  toJSON() {
    return { timestamp: this.timestamp };
  },
});

const createGeoError = (code: number, message: string): GeolocationPositionError => ({
  code,
  message,
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
});

const renderWithQueryClient = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  server.resetHandlers();
  restoreGeolocation();
  vi.restoreAllMocks();
});

afterAll(() => {
  server.close();
});

describe("Modelo de clima (@portfolio/weather)", () => {
  it("mapea códigos WMO de Open-Meteo a condiciones semánticas en español", () => {
    expect(mapWmoCode(0)).toEqual({ condition: "clear", label: "Despejado" });
    expect(mapWmoCode(2)).toEqual({
      condition: "cloudy",
      label: "Parcialmente nublado",
    });
    expect(mapWmoCode(45)).toEqual({ condition: "fog", label: "Niebla" });
    expect(mapWmoCode(61)).toEqual({ condition: "rain", label: "Lluvia ligera" });
    expect(mapWmoCode(73)).toEqual({ condition: "snow", label: "Nieve moderada" });
    expect(mapWmoCode(95)).toEqual({
      condition: "storm",
      label: "Tormenta eléctrica",
    });
    expect(mapWmoCode(1, 42)).toEqual({ condition: "wind", label: "Ventoso" });
    expect(mapWmoCode(999)).toEqual({
      condition: "cloudy",
      label: "Condición variable",
    });
  });

  it("sanitiza coordenadas WGS84 y retorna Lima ante NaN o valores fuera de rango", () => {
    expect(sanitizeCoordinates(Number.NaN, -77.04)).toEqual(DEFAULT_LIMA_LOCATION);
    expect(sanitizeCoordinates(-12.04, Number.POSITIVE_INFINITY)).toEqual(
      DEFAULT_LIMA_LOCATION,
    );
    expect(sanitizeCoordinates(91, 0)).toEqual(DEFAULT_LIMA_LOCATION);
    expect(sanitizeCoordinates(-90.1, 0)).toEqual(DEFAULT_LIMA_LOCATION);
    expect(sanitizeCoordinates(0, 181)).toEqual(DEFAULT_LIMA_LOCATION);
    expect(sanitizeCoordinates(0, -180.5)).toEqual(DEFAULT_LIMA_LOCATION);

    expect(sanitizeCoordinates(40.4168, -3.7038, "Madrid", "Europe/Madrid")).toEqual({
      latitude: 40.4168,
      longitude: -3.7038,
      label: "Madrid",
      timezone: "Europe/Madrid",
    });

    expect(sanitizeCoordinates(-0, 0)).toEqual({
      latitude: 0,
      longitude: 0,
      label: "Ubicación personalizada",
    });
  });

  it("formatea hora local con respaldo seguro ante zonas horarias inválidas", () => {
    const sampleDate = new Date("2026-12-07T20:30:00.000Z");
    expect(formatLocalTimeLabel("America/Lima", sampleDate)).toMatch(/\d{2}:\d{2}/);
    expect(formatLocalTimeLabel("Zona/Invalida", sampleDate)).toMatch(/\d{2}:\d{2}/);
  });

  it("valida la respuesta de Open-Meteo con Zod v4 y lanza AppError si es inválida", async () => {
    server.use(
      http.get(OPEN_METEO_ENDPOINT, () =>
        HttpResponse.json({ unexpected: true }),
      ),
    );

    const repository = createOpenMeteoRepository();

    let caughtError: unknown;
    try {
      await repository.getCurrentWeather(DEFAULT_LIMA_LOCATION);
    } catch (error) {
      caughtError = error;
    }

    expect(isAppError(caughtError)).toBe(true);
    if (isAppError(caughtError)) {
      expect(caughtError.code).toBe("validation");
    }
  });
});

describe("WeatherWidget y privacidad de geolocalización", () => {
  it("no llama a navigator.geolocation al montar y carga Lima por defecto", async () => {
    const getCurrentPosition = vi.fn();
    setMockGeolocation({ getCurrentPosition });

    renderWithQueryClient(<WeatherWidget />);

    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();
    expect(screen.getAllByText("22°C").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Parcialmente nublado")).toBeInTheDocument();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    const user = userEvent.setup();
    const toggleButton = screen.getByRole("button", { name: /ver pronóstico/i });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByText("23°C").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("74%")).toBeInTheDocument();
    expect(screen.getByText("14 km/h")).toBeInTheDocument();

    const hourlyList = screen.getByRole("list", { name: /pronóstico por hora/i });
    expect(within(hourlyList).getAllByRole("listitem")).toHaveLength(8);
    expect(within(hourlyList).getByText("15:00")).toBeInTheDocument();
    expect(within(hourlyList).getByText("22:00")).toBeInTheDocument();
  });

  it("mantiene Lima y muestra aviso claro cuando el usuario deniega geolocalización", async () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback | null) => {
        error?.(createGeoError(1, "User denied geolocation"));
      },
    );
    setMockGeolocation({ getCurrentPosition });

    renderWithQueryClient(<WeatherWidget defaultExpanded />);
    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /usar mi ubicación/i }));

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText(
        "Permiso de ubicación denegado. Se mantiene el clima de Lima, Perú.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Lima, Perú")).toBeInTheDocument();
  });

  it("mantiene Lima y muestra aviso si el navegador no soporta geolocalización", async () => {
    setMockGeolocation(undefined);

    renderWithQueryClient(<WeatherWidget defaultExpanded />);
    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /usar mi ubicación/i }));

    expect(
      screen.getByText(
        "Tu navegador no admite geolocalización. Se muestra el clima de Lima, Perú.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Lima, Perú")).toBeInTheDocument();
  });

  it("mantiene Lima y muestra aviso cuando la geolocalización expira o falla", async () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback | null) => {
        error?.(createGeoError(3, "Timeout"));
      },
    );
    setMockGeolocation({ getCurrentPosition });

    renderWithQueryClient(<WeatherWidget defaultExpanded />);
    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /usar mi ubicación/i }));

    expect(
      screen.getByText(
        "La solicitud de ubicación expiró. Se mantiene el clima de Lima, Perú.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Lima, Perú")).toBeInTheDocument();
  });

  it("actualiza coordenadas, muestra pronóstico horario y permite volver a Lima al conceder permiso", async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success(createPosition(40.4168, -3.7038));
    });
    setMockGeolocation({ getCurrentPosition });

    renderWithQueryClient(<WeatherWidget defaultExpanded />);
    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /usar mi ubicación/i }));

    expect(await screen.findByText("Tu ubicación")).toBeInTheDocument();
    expect(screen.getByText("11°C")).toBeInTheDocument();
    expect(screen.getByText("Ventoso")).toBeInTheDocument();

    const hourlyList = screen.getByRole("list", { name: /pronóstico por hora/i });
    expect(within(hourlyList).getAllByRole("listitem")).toHaveLength(8);

    const resetButton = screen.getByRole("button", { name: /volver a lima/i });
    await user.click(resetButton);

    await waitFor(() => {
      expect(screen.getByText("Lima, Perú")).toBeInTheDocument();
    });
    expect(screen.getAllByText("22°C").length).toBeGreaterThanOrEqual(1);
  });

  it("muestra estado de error y permite reintentar la carga", async () => {
    let attempts = 0;
    server.use(
      http.get(OPEN_METEO_ENDPOINT, () => {
        attempts += 1;
        if (attempts === 1) {
          return HttpResponse.json({ reason: "Error temporal" }, { status: 500 });
        }
        return HttpResponse.json(createMockOpenMeteoPayload());
      }),
    );

    renderWithQueryClient(<WeatherWidget />);

    expect(
      await screen.findByText("No se pudo cargar el clima actual."),
    ).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /reintentar/i }));

    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it("acepta el estado compartido de useVisitorWeather sin duplicar peticiones", async () => {
    let requestCount = 0;
    server.use(
      http.get(OPEN_METEO_ENDPOINT, () => {
        requestCount += 1;
        return HttpResponse.json(createMockOpenMeteoPayload());
      }),
    );

    function ConsumerWithSharedState() {
      const weatherState = useVisitorWeather();
      return (
        <div>
          <span data-testid="shared-condition">
            {weatherState.weather?.condition ?? "cargando"}
          </span>
          <WeatherWidget state={weatherState} />
        </div>
      );
    }

    renderWithQueryClient(<ConsumerWithSharedState />);

    expect(await screen.findByText("Lima, Perú")).toBeInTheDocument();
    expect(screen.getByTestId("shared-condition")).toHaveTextContent("cloudy");
    expect(requestCount).toBe(1);
  });
});
