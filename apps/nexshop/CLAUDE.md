# CLAUDE.md — NexShop (`apps/nexshop`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Guía técnica y operativa para contribuir o mantener **NexShop** dentro del monorepo del portafolio.

## Propósito y despliegue
- **Paquete:** `@portfolio/nexshop`
- **Ruta pública (SPA):** `/projects/nexshop/` (configurada en `vite.config.ts` con `base: "/projects/nexshop/"` y restaurada en `src/main.tsx` con `restoreSpaPath()`).
- **Modos de operación:**
  - **Modo Demo Sandbox (por defecto sin `.env`):** consulta DummyJSON (`https://dummyjson.com/products?limit=24`) con fallback automático a FakeStore (`https://fakestoreapi.com/products`) y catálogo local determinista (`FALLBACK_PRODUCTS`), más persistencia local de mutaciones CRUD, carrito (`nexshop-cart-v1`) y órdenes (`nexshop-orders-v1`).
  - **Modo Firebase (opcional):** se activa automáticamente solo si existen `VITE_FIREBASE_API_KEY` y `VITE_FIREBASE_PROJECT_ID` válidos en el entorno, usando carga diferida del SDK de Firebase.

## Arquitectura Feature-Sliced Design (FSD)
Verificada estrictamente por `eslint.config.js` (`createFsdConfig({ enforceFsd: true })`):

- `src/main.tsx`: orden obligatorio de imports (`@portfolio/shared/zod` primero, fuentes `@fontsource-variable/*`, `@portfolio/ui/styles`, `restoreSpaPath`, montaje de `<App />`).
- `src/app/`: `App.tsx` (`ErrorBoundary`, `QueryClientProvider`, `BrowserRouter`, carga diferida `lazy` + `Suspense` para `/checkout` y `/admin`).
- `src/pages/`: `CatalogPage`, `ProductDetailPage`, `CheckoutPage`, `OrdersPage`, `AdminPage`, `NotFoundPage`.
- `src/widgets/`: `NexShopLayout`, `CartDrawer`, `WeatherPromoBanner` (exportados desde `src/widgets/index.ts`).
- `src/features/`:
  - `cart`: store Zustand v5 persistido (`nexshop-cart-v1`), control de stock, cupones (`WELCOME10`, `SAVE5`, `VIP20`), envío gratis desde `$50`.
  - `checkout`: validación Zod v4 (Luhn, `MM/YY` futura, `CVC` 3–4 dígitos), creación de orden sin persistir jamás PAN ni CVC.
  - `admin-inventory`: CRUD de inventario y transiciones validadas de órdenes (`pending` -> `confirmed` -> `shipped` -> `delivered` / `cancelled`) en modo Sandbox claramente etiquetado; bloqueo estricto en modo Firebase sin Custom Claim.
  - `weather-merchandising`: función pura `getWeatherMerchandising(weather, products)` que recomienda categorías/productos y emite aviso logístico dinámico de envío.
- `src/entities/`:
  - `product`: tipos, esquemas Zod v4 con `isSafeHttpUrl` + protocolo estricto `https://`, adaptador intercambiable (`Sandbox` / `Firebase`), `ProductCard`.
  - `order`: tipos, esquemas Zod v4, grafo de transiciones permitidas y store Zustand v5 (`nexshop-orders-v1`).
- `src/shared/`: `config/env.ts`, `lib/queryClient.ts`, `lib/format.ts`.

## Reglas de seguridad no negociables
1. **Cero escalada de privilegios en cliente:** nunca agregar un selector de rol `admin` en Firebase Auth. En producción Firebase, la autorización depende exclusivamente de Custom Claims (`request.auth.token.admin == true`) y `apps/nexshop/firestore.rules`.
2. **Validación Zod v4 en todas las fronteras:** APIs externas (DummyJSON, FakeStore, Open-Meteo), formularios CRUD, cupones y checkout.
3. **URLs de imágenes estrictamente `https://`:** validadas con `isSafeHttpUrl` + comprobación de protocolo `https:`.
4. **Cero persistencia de datos sensibles de pago:** solo se guarda `cardLast4` (últimos 4 dígitos) en el pedido simulado; jamás el número completo ni el CVC.
5. **Estilos:** únicamente tokens semánticos Tailwind CSS v4 de `@portfolio/ui/styles` (nunca clases de paleta como `bg-blue-500` ni CSS personalizado).

## Comandos de verificación
```bash
pnpm --filter @portfolio/nexshop lint
pnpm --filter @portfolio/nexshop typecheck
pnpm --filter @portfolio/nexshop test:coverage
pnpm --filter @portfolio/nexshop build
```
