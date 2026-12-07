/** Acepta imágenes locales SVG en `data:` además de URLs http(s). */
export function isSafeImageUrl(raw: string): boolean {
  return raw.startsWith("data:image/svg+xml") || isSafeHttpUrl(raw);
}

/** Valida que una URL externa use exclusivamente protocolo seguro `https:` o `http:`. */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
