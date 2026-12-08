import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@portfolio/ui";
import { useWeather } from "@portfolio/weather";
import { FavoritesPage } from "@/pages/favorites";
import { HomePage } from "@/pages/home";
import { NotFoundPage } from "@/pages/not-found";
import { RecipeDetailPage } from "@/pages/recipe-detail";
import { createAppQueryClient } from "@/shared";
import { DevBitesHeader } from "@/widgets/devbites-header";

/** Enrutamiento interno de DevBites con estado compartido del clima del visitante. */
export function DevBitesRouterContent() {
  const weatherState = useWeather();

  return (
    <DevBitesHeader weatherState={weatherState}>
      <Routes>
        <Route path="/" element={<HomePage weatherState={weatherState} />} />
        <Route
          path="/dev/:username"
          element={<HomePage weatherState={weatherState} />}
        />
        <Route path="/recipe/:id" element={<RecipeDetailPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </DevBitesHeader>
  );
}

/** Raíz de la aplicación DevBites con TanStack Query, ErrorBoundary y BrowserRouter. */
export function App() {
  const [queryClient] = useState(() => createAppQueryClient());

  return (
    <ErrorBoundary fallbackTitle="Ocurrió un error en DevBites">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <DevBitesRouterContent />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
