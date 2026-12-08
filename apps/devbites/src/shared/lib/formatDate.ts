/** Formatea una marca temporal (ms) en hora legible HH:mm para avisos de rate-limit. */
export function formatResetTime(resetAtMs?: number): string | null {
  if (resetAtMs === undefined || !Number.isFinite(resetAtMs)) {
    return null;
  }

  const date = new Date(resetAtMs);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** Formatea una fecha ISO en formato corto legible en español. */
export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
