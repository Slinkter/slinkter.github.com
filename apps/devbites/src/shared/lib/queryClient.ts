import { QueryClient } from "@tanstack/react-query";
import { isAppError } from "@portfolio/shared";
import { GITHUB_STALE_TIME_MS } from "../config/api";

const GC_TIME_MS = 60 * 60 * 1000;

/** Determina si una consulta fallida debe reintentarse automáticamente. */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;

  if (isAppError(error)) {
    if (
      error.code === "rateLimit" ||
      error.code === "notFound" ||
      error.code === "validation"
    ) {
      return false;
    }

    if (error.status !== undefined && error.status >= 400 && error.status < 500) {
      return false;
    }
  }

  return true;
}

/** Crea una instancia de `QueryClient` con políticas conservadoras para APIs públicas. */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: GITHUB_STALE_TIME_MS,
        gcTime: GC_TIME_MS,
        refetchOnWindowFocus: false,
        retry: shouldRetryQuery,
      },
    },
  });
}
