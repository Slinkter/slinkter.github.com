import type { DemoRoute } from "@portfolio/shared";

const TIMEZONES: Record<string, string> = {
  "40.4": "Europe/Madrid", "19.4": "America/Mexico_City", "35.7": "Asia/Tokyo",
  "51.5": "Europe/London", "-12.0": "America/Lima", "40.7": "America/New_York",
  "-33.9": "Australia/Sydney", "52.5": "Europe/Berlin", "4.7": "America/Bogota",
  "43.7": "America/Toronto",
};

/** Clima simulado y determinista según la latitud. No consulta ningún servicio. */
export const weatherDemoRoute: DemoRoute = (url) => {
  if (url.hostname !== "api.open-meteo.com") return undefined;
  const latitude = Number(url.searchParams.get("latitude"));
  const longitude = Number(url.searchParams.get("longitude"));
  const base = Math.round(30 - Math.abs(latitude) / 3);
  const day = new Date().toISOString().slice(0, 10);
  const times = Array.from({ length: 24 }, (_, h) => `${day}T${String(h).padStart(2, "0")}:00`);
  return {
    latitude,
    longitude,
    timezone: TIMEZONES[latitude.toFixed(1)] ?? "America/Lima",
    current: {
      time: times[12], temperature_2m: base, apparent_temperature: base + 1,
      relative_humidity_2m: 70, wind_speed_10m: 12, weather_code: 3, is_day: 1,
    },
    hourly: {
      time: times,
      temperature_2m: times.map((_, h) => base - Math.abs(12 - h) / 3),
      weather_code: times.map(() => 3),
      precipitation_probability: times.map(() => 10),
    },
  };
};
