import type { Person } from "@/entities/person";

/** Índice O(1) derivado de la lista cacheada de personas por ID y por `username` normalizado. */
export interface DirectoryIndex {
  byId: Map<number, Person>;
  byUsername: Map<string, Person>;
}

/** Normaliza una cadena de búsqueda eliminando espacios externos y pasando a minúsculas. */
export function normalizeSearchValue(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Construye los mapas O(1) de acceso por ID numérico y `username` normalizado.
 * Se recalcula únicamente cuando cambia la referencia de la lista `people`.
 */
export function buildDirectoryIndex(people: readonly Person[]): DirectoryIndex {
  const byId = new Map<number, Person>();
  const byUsername = new Map<string, Person>();

  for (const person of people) {
    byId.set(person.id, person);
    byUsername.set(normalizeSearchValue(person.username), person);
  }

  return { byId, byUsername };
}

/**
 * Resuelve una consulta exacta en O(1) mediante ID numérico (`"4"` o `"#4"`)
 * o mediante `username` exacto (`"Bret"` o `"@Bret"`, sin distinguir mayúsculas).
 */
export function resolvePersonFromIndex(
  rawQuery: string,
  index: DirectoryIndex,
): Person | undefined {
  const normalized = normalizeSearchValue(rawQuery);
  if (normalized.length === 0) return undefined;

  const withoutPrefix = normalized.replace(/^[#@]+/, "");
  if (withoutPrefix.length === 0) return undefined;

  if (/^\d+$/.test(withoutPrefix)) {
    const parsedId = Number(withoutPrefix);
    if (Number.isSafeInteger(parsedId) && parsedId > 0) {
      return index.byId.get(parsedId);
    }
  }

  return index.byUsername.get(withoutPrefix);
}

/**
 * Filtra instantáneamente el directorio por nombre (`name`), alias (`username`)
 * o correo electrónico (`email`), además de coincidencia exacta por `#id`.
 */
export function filterDirectoryPeople(
  people: readonly Person[],
  rawQuery: string,
): Person[] {
  const normalized = normalizeSearchValue(rawQuery);
  if (normalized.length === 0) {
    return [...people];
  }

  const withoutAtOrHash = normalized.replace(/^[#@]+/, "");

  return people.filter((person) => {
    const nameMatch = person.name.toLowerCase().includes(normalized);
    const usernameMatch = person.username.toLowerCase().includes(withoutAtOrHash);
    const emailMatch = person.email.toLowerCase().includes(normalized);
    const idMatch =
      /^\d+$/.test(withoutAtOrHash) && String(person.id) === withoutAtOrHash;

    return nameMatch || usernameMatch || emailMatch || idMatch;
  });
}
