import { http, HttpResponse } from "msw";

export function createMockOpenMeteoResponse(overrides?: {
  weatherCode?: number;
  temperature?: number;
  windSpeed?: number;
}) {
  const weatherCode = overrides?.weatherCode ?? 0;
  const temperature = overrides?.temperature ?? 25;
  const windSpeed = overrides?.windSpeed ?? 12;

  return {
    latitude: -12.0464,
    longitude: -77.0428,
    timezone: "America/Lima",
    current: {
      time: "2026-06-15T14:00",
      temperature_2m: temperature,
      apparent_temperature: temperature + 1,
      relative_humidity_2m: 62,
      wind_speed_10m: windSpeed,
      weather_code: weatherCode,
      is_day: 1 as const,
    },
    hourly: {
      time: [
        "2026-06-15T14:00",
        "2026-06-15T15:00",
        "2026-06-15T16:00",
        "2026-06-15T17:00",
      ],
      temperature_2m: [temperature, temperature + 0.5, temperature - 0.5, temperature - 1],
      weather_code: [weatherCode, weatherCode, weatherCode, weatherCode],
      precipitation_probability: [5, 10, 10, 15],
    },
  };
}

export const handlers = [
  http.get("https://api.open-meteo.com/v1/forecast", () =>
    HttpResponse.json(createMockOpenMeteoResponse()),
  ),
];
