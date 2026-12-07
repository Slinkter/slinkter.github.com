import type { LocationCoords } from "@portfolio/weather";

/** Coordenadas crudas recibidas desde JSONPlaceholder. */
export interface PersonGeo {
  lat: string;
  lng: string;
}

/** Dirección postal y geográfica de una persona del directorio. */
export interface PersonAddress {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
  geo: PersonGeo;
}

/** Información de organización/empresa de la persona. */
export interface PersonCompany {
  name: string;
  catchPhrase: string;
  bs: string;
}

/** Entidad de dominio para una persona del directorio social. */
export interface Person {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  address: PersonAddress;
  company: PersonCompany;
}

/** Publicación escrita por una persona en JSONPlaceholder. */
export interface PersonPost {
  id: number;
  userId: number;
  title: string;
  body: string;
}

/** Resultado discriminado de la validación de coordenadas WGS84. */
export type SanitizedGeoResult =
  | { valid: true; lat: number; lng: number }
  | { valid: false; reason: "invalid_format" | "out_of_range" };

/** Ubicación resuelta y saneada lista para consultar clima y hora local. */
export interface ResolvedPersonLocation {
  coords: LocationCoords;
  cityLabel: string;
  originalCity: string;
  hasValidCoords: boolean;
  isMappedCity: boolean;
  invalidReason?: "invalid_format" | "out_of_range";
}
