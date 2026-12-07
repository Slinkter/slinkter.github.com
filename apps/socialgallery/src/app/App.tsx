import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "@portfolio/ui";
import { DirectoryPage } from "@/pages/DirectoryPage";
import { FavoritesPage } from "@/pages/FavoritesPage";
import { GalleryPage } from "@/pages/GalleryPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { appQueryClient } from "@/shared";
import { SocialGalleryLayout } from "@/widgets";

export interface AppProps {
  queryClient?: QueryClient;
}

/** Raíz de la aplicación SocialGallery con TanStack Query v5, ErrorBoundary y React Router v7. */
export function App({ queryClient = appQueryClient }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary fallbackTitle="Ocurrió un error inesperado en SocialGallery">
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <SocialGalleryLayout>
            <Routes>
              <Route path="/" element={<DirectoryPage />} />
              <Route path="/person/:id" element={<DirectoryPage />} />
              <Route path="/people/:id" element={<DirectoryPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </SocialGalleryLayout>
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
