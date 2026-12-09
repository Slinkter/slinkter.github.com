import { AppError } from "./appError";

/** Opciones de una petición. */
export interface RequestOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

/** Cliente de solo lectura; devuelve `unknown` para obligar a validar. */
export interface HttpClient {
  get: (path: string, options?: RequestOptions) => Promise<unknown>;
}

/** Configuración del cliente; `fetchFn` permite pruebas. */
export interface HttpClientConfig {
  baseUrl: string;
  timeoutMs?: number;
  defaultHeaders?: Record<string, string>;
  fetchFn?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 10_000;

const parseResetHeader = (headers: Headers): number | undefined => {
  const raw = headers.get("x-ratelimit-reset");
  if (!raw) return undefined;
  const epochSeconds = Number(raw);
  return Number.isFinite(epochSeconds) ? epochSeconds * 1000 : undefined;
};

const isRateLimited = (status: number, headers: Headers): boolean => {
  if (status === 429) return true;
  if (status === 403 && headers.get("x-ratelimit-remaining") === "0") return true;
  return false;
};

/**
 * Crea un cliente JSON con tiempo límite y errores uniformes.
 *
 * @throws {AppError} Ante fallo de red, tiempo agotado, estado HTTP o JSON no válido.
 * Si cancela quien llama, se propaga el error original.
 */
export function createHttpClient({
  baseUrl,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  defaultHeaders,
  fetchFn = (input, init) => fetch(input, init),
}: HttpClientConfig): HttpClient {
  const root = baseUrl.replace(/\/+$/, "");

  return {
    async get(path, { signal, headers } = {}) {
      const controller = new AbortController();
      let hasTimedOut = false;

      const timeoutId = setTimeout(() => {
        hasTimedOut = true;
        controller.abort();
      }, timeoutMs);

      const handleAbort = () => controller.abort();
      if (signal?.aborted) handleAbort();
      signal?.addEventListener("abort", handleAbort);

      try {
        const url = path.startsWith("http://") || path.startsWith("https://")
          ? path
          : `${root}/${path.replace(/^\/+/, "")}`;

        const response = await fetchFn(url, {
          headers: { Accept: "application/json", ...defaultHeaders, ...headers },
          signal: controller.signal,
        });

        if (!response.ok) {
          if (isRateLimited(response.status, response.headers)) {
            throw new AppError(
              "rateLimit",
              "Se alcanzó el límite de peticiones de la API. Intenta nuevamente en unos minutos.",
              response.status,
              { resetAt: parseResetHeader(response.headers), remaining: 0 },
            );
          }

          const code = response.status === 404 ? "notFound" : "http";
          throw new AppError(code, `HTTP ${response.status}`, response.status);
        }

        return await response.json().catch((error: unknown) => {
          if (controller.signal.aborted) throw error;
          throw new AppError("invalidResponse", "La respuesta no es JSON válido", response.status);
        });
      } catch (error) {
        if (error instanceof AppError) throw error;
        if (hasTimedOut) throw new AppError("timeout", `Sin respuesta en ${timeoutMs} ms`);
        if (signal?.aborted) throw error;
        throw new AppError("network", error instanceof Error ? error.message : String(error));
      } finally {
        clearTimeout(timeoutId);
        signal?.removeEventListener("abort", handleAbort);
      }
    },
  };
}
