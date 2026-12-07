import { lazy, Suspense } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary, Spinner } from "@portfolio/ui";
import { appQueryClient } from "@/shared";
import { PokeVerseLayout } from "@/widgets";
import { HomePage } from "@/pages/HomePage";

const PokemonDetailPage = lazy(() =>
  import("@/pages/PokemonDetailPage").then((mod) => ({ default: mod.PokemonDetailPage })),
);
const MultiversePage = lazy(() =>
  import("@/pages/MultiversePage").then((mod) => ({ default: mod.MultiversePage })),
);
const CharacterDetailPage = lazy(() =>
  import("@/pages/CharacterDetailPage").then((mod) => ({ default: mod.CharacterDetailPage })),
);
const CollectionPage = lazy(() =>
  import("@/pages/CollectionPage").then((mod) => ({ default: mod.CollectionPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((mod) => ({ default: mod.NotFoundPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-48 items-center justify-center py-12">
      <Spinner label="Cargando vista..." />
    </div>
  );
}

/** Árbol de rutas SPA de PokeVerse reusable tanto con `BrowserRouter` como con `MemoryRouter`. */
export function PokeVerseRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route element={<PokeVerseLayout />}>
          <Route index element={<HomePage />} />
          <Route path="pokemon/:id" element={<PokemonDetailPage />} />
          <Route path="multiverse" element={<MultiversePage />} />
          <Route path="character/:id" element={<CharacterDetailPage />} />
          <Route path="characters/:id" element={<CharacterDetailPage />} />
          <Route path="collection" element={<CollectionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export interface AppProps {
  readonly queryClient?: QueryClient;
}

/** Punto de entrada raíz de PokeVerse con TanStack Query v5, ErrorBoundary y BrowserRouter. */
export function App({ queryClient = appQueryClient }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary fallbackTitle="Ocurrió un error en PokeVerse">
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <PokeVerseRoutes />
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
