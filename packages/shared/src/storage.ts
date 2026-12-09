import type { ZodType } from "zod";

/**
 * Lee y valida un registro JSON desde `localStorage`.
 * Si no existe, falla el parseo o no cumple el esquema, retorna `fallback` sin lanzar excepción.
 */
export function readStorage<T>(key: string, schema: ZodType<T>, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsed);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Guarda un valor como JSON.
 *
 * @returns `false` si el almacenamiento está lleno o bloqueado.
 */
export function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
