import { QueryClient } from "@tanstack/react-query";

/** Crea una instancia de TanStack Query con política estándar para NexShop. */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/** Instancia compartida para el árbol principal de la aplicación. */
export const queryClient = createAppQueryClient();
