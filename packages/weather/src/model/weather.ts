/** Condiciones climáticas semánticas normalizadas para toda la plataforma. */
export type WeatherCondition =
  | "clear"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "fog"
  | "wind";

/** Coordenadas geográficas WGS84 con etiqueta visible y zona horaria opcional. */
export interface LocationCoords {
  latitude: number;
  longitude: number;
  label: string;
  timezone?: string;
}

/** Ubicación por defecto (Lima, Perú) usada antes de cualquier permiso de geolocalización. */
export const DEFAULT_LIMA_LOCATION: LocationCoords = {
  latitude: -12.0464,
  longitude: -77.0428,
  label: "Lima, Perú",
  timezone: "America/Lima",
};

/** Punto individual del pronóstico por hora. */
export interface HourlyForecastPoint {
  time: string;
  hourLabel: string;
  temperatureC: number;
  weatherCode: number;
  condition: WeatherCondition;
  precipitationProbability: number;
}

/** Instantánea completa del clima actual y pronóstico próximo. */
export interface WeatherSnapshot {
  location: LocationCoords;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  weatherCode: number;
  condition: WeatherCondition;
  conditionLabel: string;
  isDay: boolean;
  localTimeLabel: string;
  timezone: string;
  hourly: HourlyForecastPoint[];
}

/** Resultado normalizado al mapear un código WMO de Open-Meteo. */
export interface WmoMapping {
  condition: WeatherCondition;
  label: string;
}

const WINDY_THRESHOLD_KMH = 35;

const WMO_CODE_MAP: Readonly<Record<number, WmoMapping>> = {
  0: { condition: "clear", label: "Despejado" },
  1: { condition: "clear", label: "Mayormente despejado" },
  2: { condition: "cloudy", label: "Parcialmente nublado" },
  3: { condition: "cloudy", label: "Nublado" },
  45: { condition: "fog", label: "Niebla" },
  48: { condition: "fog", label: "Niebla con escarcha" },
  51: { condition: "rain", label: "Llovizna ligera" },
  53: { condition: "rain", label: "Llovizna moderada" },
  55: { condition: "rain", label: "Llovizna intensa" },
  56: { condition: "rain", label: "Llovizna helada ligera" },
  57: { condition: "rain", label: "Llovizna helada intensa" },
  61: { condition: "rain", label: "Lluvia ligera" },
  63: { condition: "rain", label: "Lluvia moderada" },
  65: { condition: "rain", label: "Lluvia intensa" },
  66: { condition: "rain", label: "Lluvia helada ligera" },
  67: { condition: "rain", label: "Lluvia helada intensa" },
  71: { condition: "snow", label: "Nieve ligera" },
  73: { condition: "snow", label: "Nieve moderada" },
  75: { condition: "snow", label: "Nieve intensa" },
  77: { condition: "snow", label: "Granos de nieve" },
  80: { condition: "rain", label: "Chubascos ligeros" },
  81: { condition: "rain", label: "Chubascos moderados" },
  82: { condition: "rain", label: "Chubascos intensos" },
  85: { condition: "snow", label: "Chubascos de nieve ligeros" },
  86: { condition: "snow", label: "Chubascos de nieve intensos" },
  95: { condition: "storm", label: "Tormenta eléctrica" },
  96: { condition: "storm", label: "Tormenta con granizo ligero" },
  99: { condition: "storm", label: "Tormenta con granizo intenso" },
};

/**
 * Valida un par de coordenadas WGS84 (`[-90, 90]` y `[-180, 180]`).
 * Retorna `DEFAULT_LIMA_LOCATION` cuando los valores son `NaN`, no finitos o fuera de rango.
 */
export function sanitizeCoordinates(
  lat: number,
  lng: number,
  label = "Ubicación personalizada",
  timezone?: string,
): LocationCoords {
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return DEFAULT_LIMA_LOCATION;
  }

  const normalizedLat = lat === 0 ? 0 : lat;
  const normalizedLng = lng === 0 ? 0 : lng;

  return timezone
    ? { latitude: normalizedLat, longitude: normalizedLng, label, timezone }
    : { latitude: normalizedLat, longitude: normalizedLng, label };
}

/**
 * Convierte un código meteorológico WMO de Open-Meteo a una condición semántica y etiqueta en español.
 * Si el cielo está despejado o nublado y el viento supera el umbral configurado, clasifica como `wind`.
 */
export function mapWmoCode(code: number, windSpeedKmh?: number): WmoMapping {
  const mapped = WMO_CODE_MAP[code];
  if (!mapped) {
    return { condition: "cloudy", label: "Condición variable" };
  }

  if (
    (mapped.condition === "clear" || mapped.condition === "cloudy") &&
    windSpeedKmh !== undefined &&
    Number.isFinite(windSpeedKmh) &&
    windSpeedKmh >= WINDY_THRESHOLD_KMH
  ) {
    return { condition: "wind", label: "Ventoso" };
  }

  return mapped;
}
