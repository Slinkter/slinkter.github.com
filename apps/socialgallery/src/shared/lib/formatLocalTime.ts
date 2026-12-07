/**
 * Formatea una hora local para una zona horaria IANA válida en formato `es-PE`.
 * Devuelve `null` si la zona horaria es inválida o no puede formatearse.
 */
export function formatLocalClock(
  timezone: string | undefined,
  referenceDate: Date = new Date(),
): string | null {
  if (!timezone || timezone.trim().length === 0) {
    return null;
  }

  try {
    return new Intl.DateTimeFormat("es-PE", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(referenceDate);
  } catch {
    return null;
  }
}
