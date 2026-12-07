import { QueryClient } from "@tanstack/react-query";
import { isAppError } from "@portfolio/shared";
import { DIRECTORY_STALE_TIME_MS } from "../config/api";

const NON_RETRYABLE_ERROR_CODES = new Set(["notFound", "validation", "rateLimit"]);

/**
 * Crea una instancia configurada de `QueryClient` para TanStack Query v5.
 * Evita reintentos innecesarios ante errores 404, de validación Zod o rate-limit.
 */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DIRECTORY_STALE_TIME_MS,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (isAppError(error) && NON_RETRYABLE_ERROR_CODES.has(error.code)) {
            return false;
          }
          return failureCount < 1;
        },
      },
    },
  });
}

/** Instancia por defecto usada por la aplicación en tiempo de ejecución. */
export const appQueryClient = createAppQueryClient();
