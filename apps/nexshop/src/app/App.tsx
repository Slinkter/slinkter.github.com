import { Suspense, lazy } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary, Spinner } from "@portfolio/ui";
import { useVisitorWeather } from "@portfolio/weather";
import { CatalogPage } from "@/pages/CatalogPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { queryClient as defaultQueryClient } from "@/shared";
import { NexShopLayout } from "@/widgets";

const LazyCheckoutPage = lazy(() =>
  import("@/pages/CheckoutPage").then((module) => ({
    default: module.CheckoutPage,
  })),
);

const LazyAdminPage = lazy(() =>
  import("@/pages/AdminPage").then((module) => ({
    default: module.AdminPage,
  })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-60 items-center justify-center">
      <Spinner label="Cargando vista..." />
    </div>
  );
}

/** Árbol de rutas y layout compartido de NexShop (reutilizable con MemoryRouter en pruebas). */
export function NexShopRoutes() {
  const weatherState = useVisitorWeather();

  return (
    <NexShopLayout weatherState={weatherState}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route
            path="/"
            element={<CatalogPage weather={weatherState.weather} />}
          />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route
            path="/checkout"
            element={<LazyCheckoutPage weather={weatherState.weather} />}
          />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/admin" element={<LazyAdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </NexShopLayout>
  );
}

export interface AppProps {
  client?: QueryClient;
}

export function App({ client = defaultQueryClient }: AppProps) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={client}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <NexShopRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
