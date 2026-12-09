import { QueryClient } from "@tanstack/react-query";
import { isAppError } from "@portfolio/shared";

/** Crea una instancia configurada de TanStack Query v5 para PokeVerse. */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (
            isAppError(error) &&
            (error.code === "notFound" ||
              error.code === "validation" ||
              error.code === "rateLimit")
          ) {
            return false;
          }
          return failureCount < 1;
        },
      },
    },
  });
}

/** Cliente de TanStack Query compartido por la aplicación. */
export const appQueryClient = createAppQueryClient();
