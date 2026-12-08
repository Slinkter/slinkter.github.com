import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import {
  createOpenMeteoRepository,
  type WeatherRepository,
} from "../api/openMeteoRepository";
import {
  DEFAULT_LIMA_LOCATION,
  sanitizeCoordinates,
  type LocationCoords,
  type WeatherSnapshot,
} from "../model/weather";

/** Tiempo de vigencia en caché para consultas de clima (15 minutos). */
export const WEATHER_STALE_TIME_MS = 15 * 60 * 1000;

const defaultWeatherRepository = createOpenMeteoRepository();

/** Opciones de configuración para `useLocationWeather`. */
export interface UseLocationWeatherOptions {
  enabled?: boolean;
  repository?: WeatherRepository;
  staleTimeMs?: number;
}

/** Estado del permiso y solicitud de geolocalización bajo demanda. */
export type GeoStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unsupported"
  | "error";

/** Opciones para `useVisitorWeather`. */
export interface UseVisitorWeatherOptions {
  repository?: WeatherRepository;
  staleTimeMs?: number;
}

/** Estado y acciones devueltos por `useVisitorWeather`. */
export interface VisitorWeatherState {
  weather: WeatherSnapshot | undefined;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => Promise<unknown>;
  location: LocationCoords;
  geoStatus: GeoStatus;
  geoMessage: string | null;
  requestUserLocation: () => void;
  resetToDefault: () => void;
}

const GEOLOCATION_PERMISSION_DENIED = 1;
const GEOLOCATION_TIMEOUT = 3;

/**
 * Consulta el clima para cualquier coordenada WGS84 usando TanStack Query.
 * Valida las coordenadas antes de construir la clave de caché y ejecutar la petición.
 */
export function useLocationWeather(
  coords: LocationCoords,
  options?: UseLocationWeatherOptions,
): UseQueryResult<WeatherSnapshot> {
  const safeCoords = sanitizeCoordinates(
    coords.latitude,
    coords.longitude,
    coords.label,
    coords.timezone,
  );
  const repository = options?.repository ?? defaultWeatherRepository;

  return useQuery<WeatherSnapshot>({
    queryKey: [
      "weather",
      "location",
      Number(safeCoords.latitude.toFixed(4)),
      Number(safeCoords.longitude.toFixed(4)),
    ],
    queryFn: ({ signal }) => repository.getCurrentWeather(safeCoords, { signal }),
    staleTime: options?.staleTimeMs ?? WEATHER_STALE_TIME_MS,
    enabled: options?.enabled ?? true,
  });
}

/**
 * Gestiona el clima del visitante iniciando siempre en `DEFAULT_LIMA_LOCATION`.
 * Nunca invoca `navigator.geolocation` al montar; solo lo hace tras `requestUserLocation()`.
 */
export function useVisitorWeather(
  options?: UseVisitorWeatherOptions,
): VisitorWeatherState {
  const [location, setLocation] = useState<LocationCoords>(DEFAULT_LIMA_LOCATION);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const query = useLocationWeather(location, {
    repository: options?.repository,
    staleTimeMs: options?.staleTimeMs,
  });

  const requestUserLocation = useCallback(() => {
    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator) ||
      !navigator.geolocation ||
      typeof navigator.geolocation.getCurrentPosition !== "function"
    ) {
      setLocation(DEFAULT_LIMA_LOCATION);
      setGeoStatus("unsupported");
      setGeoMessage(
        "Tu navegador no admite geolocalización. Se muestra el clima de Lima, Perú.",
      );
      return;
    }

    setGeoStatus("requesting");
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) return;

        const { latitude, longitude } = position.coords;
        const sanitized = sanitizeCoordinates(latitude, longitude, "Tu ubicación");

        if (sanitized === DEFAULT_LIMA_LOCATION) {
          setLocation(DEFAULT_LIMA_LOCATION);
          setGeoStatus("error");
          setGeoMessage(
            "No se obtuvieron coordenadas válidas. Se mantiene el clima de Lima, Perú.",
          );
          return;
        }

        setLocation(sanitized);
        setGeoStatus("granted");
        setGeoMessage(null);
      },
      (error) => {
        if (!isMountedRef.current) return;

        setLocation(DEFAULT_LIMA_LOCATION);

        if (error.code === GEOLOCATION_PERMISSION_DENIED) {
          setGeoStatus("denied");
          setGeoMessage(
            "Permiso de ubicación denegado. Se mantiene el clima de Lima, Perú.",
          );
          return;
        }

        if (error.code === GEOLOCATION_TIMEOUT) {
          setGeoStatus("error");
          setGeoMessage(
            "La solicitud de ubicación expiró. Se mantiene el clima de Lima, Perú.",
          );
          return;
        }

        setGeoStatus("error");
        setGeoMessage(
          "No fue posible detectar tu ubicación. Se mantiene el clima de Lima, Perú.",
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: 5 * 60 * 1000,
      },
    );
  }, []);

  const resetToDefault = useCallback(() => {
    setLocation(DEFAULT_LIMA_LOCATION);
    setGeoStatus("idle");
    setGeoMessage(null);
  }, []);

  return {
    weather: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
    location,
    geoStatus,
    geoMessage,
    requestUserLocation,
    resetToDefault,
  };
}
