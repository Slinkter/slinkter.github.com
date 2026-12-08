/**
 * Endpoints por defecto de las Cloud Functions de contacto (ADR-0013).
 * Se sobrescriben con VITE_API_URL y VITE_STATUS_URL. Vite también los usa para
 * construir la CSP, así que deben ser orígenes https exactos.
 */
export const DEFAULT_API_URL = "https://sendcontactemail-4tpkbpxonq-uc.a.run.app";
export const DEFAULT_STATUS_URL = "https://checkmessagestatus-4tpkbpxonq-uc.a.run.app";
