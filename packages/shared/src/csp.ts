import type { Plugin } from "vite";

export interface CspOptions {
  connectSrc?: string[];
  imgSrc?: string[];
}

/**
 * Inyecta una Content Security Policy estricta solo en el build de producción
 * (en desarrollo rompería HMR de Vite).
 */
export function createCspPlugin({ connectSrc = [], imgSrc = [] }: CspOptions = {}): Plugin {
  const connectSources = ["'self'", "https://api.open-meteo.com", ...connectSrc].join(" ");
  const imgSources = ["'self'", "data:", "https:", ...imgSrc].join(" ");

  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSources}`,
    "font-src 'self' data:",
    `connect-src ${connectSources}`,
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
