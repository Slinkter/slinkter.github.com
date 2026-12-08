import { AppError, createHttpClient, type HttpClient } from "@portfolio/shared";
import {
  mapWmoCode,
  sanitizeCoordinates,
  type HourlyForecastPoint,
  type LocationCoords,
  type WeatherSnapshot,
} from "../model/weather";
import { openMeteoResponseSchema, type OpenMeteoResponse } from "./openMeteoSchema";

/** URL base de la API pública y gratuita Open-Meteo (sin API key). */
export const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1";

const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_speed_10m",
  "weather_code",
  "is_day",
].join(",");

const HOURLY_FIELDS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
].join(",");

const HOURLY_FORECAST_LIMIT = 8;

/** Contrato del repositorio de clima desacoplado del proveedor HTTP. */
export interface WeatherRepository {
  getCurrentWeather: (
    coords: LocationCoords,
    options?: { signal?: AbortSignal },
  ) => Promise<WeatherSnapshot>;
}

/**
 * Formatea la hora local usando `Intl.DateTimeFormat("es-PE")` con respaldo seguro
 * ante zonas horarias inválidas.
 */
export function formatLocalTimeLabel(
  timezone: string,
  referenceDate: Date = new Date(),
): string {
  try {
    return new Intl.DateTimeFormat("es-PE", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(referenceDate);
  } catch {
    return new Intl.DateTimeFormat("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(referenceDate);
  }
}

const extractHourLabel = (isoTime: string): string => {
  const tIndex = isoTime.indexOf("T");
  if (tIndex !== -1 && isoTime.length >= tIndex + 6) {
    return isoTime.slice(tIndex + 1, tIndex + 6);
  }
  return isoTime;
};

const extractUpcomingHourly = (data: OpenMeteoResponse): HourlyForecastPoint[] => {
  const { time: times, temperature_2m: temperatures, weather_code: codes } = data.hourly;
  const probabilities = data.hourly.precipitation_probability;
  const currentTime = data.current.time;

  const matchedIndex = times.findIndex((entry) => entry >= currentTime);
  const startIndex = matchedIndex === -1 ? 0 : matchedIndex;
  const points: HourlyForecastPoint[] = [];

  for (
    let index = startIndex;
    index < times.length && points.length < HOURLY_FORECAST_LIMIT;
    index += 1
  ) {
    const time = times[index];
    const temperatureC = temperatures[index];
    const weatherCode = codes[index];

    if (time === undefined || temperatureC === undefined || weatherCode === undefined) {
      continue;
    }

    const rawProbability = probabilities?.[index];
    const precipitationProbability =
      typeof rawProbability === "number" && Number.isFinite(rawProbability)
        ? Math.min(100, Math.max(0, Math.round(rawProbability)))
        : 0;

    const { condition } = mapWmoCode(weatherCode);

    points.push({
      time,
      hourLabel: extractHourLabel(time),
      temperatureC,
      weatherCode,
      condition,
      precipitationProbability,
    });
  }

  return points;
};

/** Crea una instancia del repositorio de clima respaldada por Open-Meteo y Zod v4. */
export function createOpenMeteoRepository(httpClient?: HttpClient): WeatherRepository {
  const client =
    httpClient ??
    createHttpClient({
      baseUrl: OPEN_METEO_BASE_URL,
      timeoutMs: 10_000,
    });

  return {
    async getCurrentWeather(coords, options) {
      const safeCoords = sanitizeCoordinates(
        coords.latitude,
        coords.longitude,
        coords.label,
        coords.timezone,
      );

      const params = new URLSearchParams({
        latitude: String(safeCoords.latitude),
        longitude: String(safeCoords.longitude),
        current: CURRENT_FIELDS,
        hourly: HOURLY_FIELDS,
        forecast_days: "2",
        timezone: "auto",
      });

      const raw = await client.get(`forecast?${params.toString()}`, {
        signal: options?.signal,
      });

      const parsed = openMeteoResponseSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "La respuesta del servicio de clima no tiene el formato esperado.",
        );
      }

      const data = parsed.data;
      const resolvedTimezone = data.timezone;
      const { condition, label: conditionLabel } = mapWmoCode(
        data.current.weather_code,
        data.current.wind_speed_10m,
      );

      return {
        location: {
          ...safeCoords,
          timezone: resolvedTimezone,
        },
        temperatureC: data.current.temperature_2m,
        apparentTemperatureC: data.current.apparent_temperature,
        humidityPercent: data.current.relative_humidity_2m,
        windSpeedKmh: data.current.wind_speed_10m,
        weatherCode: data.current.weather_code,
        condition,
        conditionLabel,
        isDay: data.current.is_day === 1,
        localTimeLabel: formatLocalTimeLabel(resolvedTimezone),
        timezone: resolvedTimezone,
        hourly: extractUpcomingHourly(data),
      };
    },
  };
}
