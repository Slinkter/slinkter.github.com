export { weatherDemoRoute } from "./demo";
export {
  DEFAULT_LIMA_LOCATION,
  mapWmoCode,
  sanitizeCoordinates,
  type HourlyForecastPoint,
  type LocationCoords,
  type WeatherCondition,
  type WeatherSnapshot,
  type WmoMapping,
} from "./model/weather";

export {
  openMeteoCurrentSchema,
  openMeteoHourlySchema,
  openMeteoResponseSchema,
  type OpenMeteoResponse,
} from "./api/openMeteoSchema";

export {
  OPEN_METEO_BASE_URL,
  createOpenMeteoRepository,
  formatLocalTimeLabel,
  type WeatherRepository,
} from "./api/openMeteoRepository";

export {
  WEATHER_STALE_TIME_MS,
  useLocationWeather,
  useVisitorWeather,
  useVisitorWeather as useWeather,
  type GeoStatus,
  type UseLocationWeatherOptions,
  type UseVisitorWeatherOptions,
  type VisitorWeatherState,
} from "./hooks/useWeather";

export { WeatherWidget, type WeatherWidgetProps } from "./ui/WeatherWidget";
