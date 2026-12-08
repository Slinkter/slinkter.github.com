import type { Plugin } from "vite";

/**
 * Orígenes adicionales por directiva (ADR-0013). Solo se aceptan orígenes HTTPS
 * exactos (p. ej. "https://sendcontactemail-xyz-uc.a.run.app"); cualquier otro
 * valor lanza un error para impedir la inyección de directivas.
 */
export interface CspOptions {
  connectSrc?: readonly string[];
  fontSrc?: readonly string[];
  imgSrc?: readonly string[];
}

const ORIGIN_RE = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d{1,5})?$/i;

/** Valida y normaliza orígenes HTTPS. Lanza si alguno no es un origen exacto. */
export function assertHttpsOrigins(origins: readonly string[] | undefined): string[] {
  return (origins ?? []).map((origin) => {
    if (!ORIGIN_RE.test(origin)) {
      throw new Error(`CSP: origen no válido "${origin}". Usa un origen https:// exacto, sin rutas.`);
    }
    return origin;
  });
}

/**
 * Inyecta una Content Security Policy estricta solo en el build de producción
 * (en desarrollo rompería HMR de Vite). Por defecto el navegador bloquea cualquier
 * conexión, fuente o imagen externa; las opciones añaden orígenes concretos.
 */
export function createCspPlugin(options: CspOptions = {}): Plugin {
  const connectExtra = assertHttpsOrigins(options.connectSrc);
  const fontExtra = assertHttpsOrigins(options.fontSrc);
  const imgExtra = assertHttpsOrigins(options.imgSrc);

  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    ["img-src", "'self'", "data:", ...imgExtra].join(" "),
    ["font-src", "'self'", "data:", ...fontExtra].join(" "),
    ["connect-src", "'self'", ...connectExtra].join(" "),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  return {
    name: "portfolio-content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy },
        injectTo: "head-prepend",
      },
    ],
  };
}
