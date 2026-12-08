import { z } from "zod";
import { isSafeHttpUrl } from "@portfolio/shared";
import { sanitizeCoordinates } from "@portfolio/weather";
import type { Person, ResolvedPersonLocation, SanitizedGeoResult } from "./types";

/** Esquema Zod v4 para las coordenadas `geo` de JSONPlaceholder. */
export const GeoSchema = z.object({
  lat: z.union([z.string(), z.number()]).transform((value) => String(value).trim()),
  lng: z.union([z.string(), z.number()]).transform((value) => String(value).trim()),
});

/** Esquema Zod v4 para la dirección postal de una persona. */
export const AddressSchema = z.object({
  street: z.string().default(""),
  suite: z.string().default(""),
  city: z.string().min(1),
  zipcode: z.string().default(""),
  geo: GeoSchema,
});

/** Esquema Zod v4 para la empresa de una persona. */
export const CompanySchema = z.object({
  name: z.string().min(1),
  catchPhrase: z.string().default(""),
  bs: z.string().default(""),
});

/** Esquema Zod v4 para una persona retornada por `/users` o `/users/:id`. */
export const PersonSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  username: z.string().min(1),
  email: z.string().min(1),
  phone: z.string().default(""),
  website: z.string().default(""),
  address: AddressSchema,
  company: CompanySchema,
});

/** Esquema Zod v4 para la lista completa de personas. */
export const PersonListSchema = z.array(PersonSchema);

/** Esquema Zod v4 para una publicación de `/posts?userId=:id`. */
export const PersonPostSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  title: z.string().min(1),
  body: z.string().min(1),
});

/** Esquema Zod v4 para el listado de publicaciones de una persona. */
export const PersonPostListSchema = z.array(PersonPostSchema);

interface RealCityPreset {
  label: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * Ciudades reales del mundo asignadas a los IDs 1..10 de JSONPlaceholder
 * cuando sus coordenadas sintéticas caen en océanos o fuera de rango WGS84.
 */
const REAL_WORLD_CITIES_BY_PERSON_ID: Readonly<Record<number, RealCityPreset>> = {
  1: { label: "Madrid, España", latitude: 40.4168, longitude: -3.7038, timezone: "Europe/Madrid" },
  2: { label: "Ciudad de México, México", latitude: 19.4326, longitude: -99.1332, timezone: "America/Mexico_City" },
  3: { label: "Tokio, Japón", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
  4: { label: "Londres, Reino Unido", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
  5: { label: "Lima, Perú", latitude: -12.0464, longitude: -77.0428, timezone: "America/Lima" },
  6: { label: "Nueva York, EE. UU.", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
  7: { label: "Sídney, Australia", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
  8: { label: "Berlín, Alemania", latitude: 52.52, longitude: 13.405, timezone: "Europe/Berlin" },
  9: { label: "Bogotá, Colombia", latitude: 4.711, longitude: -74.0721, timezone: "America/Bogota" },
  10: { label: "Toronto, Canadá", latitude: 43.6532, longitude: -79.3832, timezone: "America/Toronto" },
};

const SYNTHETIC_JSONPLACEHOLDER_CITIES = new Set([
  "gwenborough",
  "wisokyburgh",
  "mckenziehaven",
  "south elvis",
  "roscoeview",
  "south christy",
  "howemouth",
  "aliyaview",
  "bartholomebury",
  "lebsackbury",
]);

/**
 * Valida un par de coordenadas crudas frente al rango geográfico WGS84 (`[-90, 90]`, `[-180, 180]`).
 */
export function sanitizeGeoCoordinates(
  lat: string | number,
  lng: string | number,
): SanitizedGeoResult {
  const latStr = typeof lat === "string" ? lat.trim() : String(lat);
  const lngStr = typeof lng === "string" ? lng.trim() : String(lng);

  if (latStr.length === 0 || lngStr.length === 0) {
    return { valid: false, reason: "invalid_format" };
  }

  const parsedLat = Number(latStr);
  const parsedLng = Number(lngStr);

  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
    return { valid: false, reason: "invalid_format" };
  }

  if (parsedLat < -90 || parsedLat > 90 || parsedLng < -180 || parsedLng > 180) {
    return { valid: false, reason: "out_of_range" };
  }

  return {
    valid: true,
    lat: parsedLat === 0 ? 0 : parsedLat,
    lng: parsedLng === 0 ? 0 : parsedLng,
  };
}

/**
 * Resuelve la ubicación de una persona para consultas en `@portfolio/weather`.
 * - Mapea los IDs 1..10 con ciudades sintéticas de JSONPlaceholder (o fuera de rango) a ciudades reales.
 * - Sanea todas las coordenadas válidas con `sanitizeCoordinates` de `@portfolio/weather`.
 * - Si una persona no mapeada trae coordenadas inválidas o fuera de rango, devuelve `hasValidCoords: false`
 *   para evitar peticiones HTTP 400 a Open-Meteo.
 */
export function resolvePersonLocation(person: Person): ResolvedPersonLocation {
  const originalCity = person.address.city.trim() || "Ubicación desconocida";
  const normalizedCity = originalCity.toLowerCase();
  const parsedGeo = sanitizeGeoCoordinates(person.address.geo.lat, person.address.geo.lng);
  const preset = REAL_WORLD_CITIES_BY_PERSON_ID[person.id];

  const shouldUsePreset =
    preset !== undefined &&
    (!parsedGeo.valid || SYNTHETIC_JSONPLACEHOLDER_CITIES.has(normalizedCity));

  if (shouldUsePreset && preset) {
    const coords = sanitizeCoordinates(
      preset.latitude,
      preset.longitude,
      preset.label,
      preset.timezone,
    );
    return {
      coords,
      cityLabel: preset.label,
      originalCity,
      hasValidCoords: true,
      isMappedCity: true,
    };
  }

  if (parsedGeo.valid) {
    const coords = sanitizeCoordinates(parsedGeo.lat, parsedGeo.lng, originalCity);
    return {
      coords,
      cityLabel: originalCity,
      originalCity,
      hasValidCoords: true,
      isMappedCity: false,
    };
  }

  return {
    coords: sanitizeCoordinates(Number.NaN, Number.NaN, originalCity),
    cityLabel: originalCity,
    originalCity,
    hasValidCoords: false,
    isMappedCity: false,
    invalidReason: parsedGeo.reason,
  };
}

/** Obtiene hasta 2 iniciales en mayúsculas a partir del nombre completo de una persona. */
export function getPersonInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

/** Normaliza y valida un sitio web de perfil asegurando protocolo `https://` seguro. */
export function normalizeWebsiteUrl(rawWebsite: string): string | null {
  const trimmed = rawWebsite.trim();
  if (trimmed.length === 0) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return isSafeHttpUrl(candidate) ? candidate : null;
}
