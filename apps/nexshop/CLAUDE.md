# CLAUDE.md — NexShop (`apps/nexshop`)

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

Guía técnica y operativa para contribuir o mantener **NexShop** dentro del monorepo del portafolio.

## Propósito y despliegue
- **Paquete:** `@portfolio/nexshop`
- **Ruta pública (SPA):** `/projects/nexshop/` (configurada en `vite.config.ts` con `base: "/projects/nexshop/"` y restaurada en `src/main.tsx` con `restoreSpaPath()`).
- **Modo único: Demo Sandbox (ADR-0009).** No hay llamadas de red ni adaptador Firebase. El catálogo es local (`FALLBACK_PRODUCTS` en `entities/product/api/fallbackCatalog.ts`); las mutaciones de inventario viven en `localStorage` (`nexshop-sandbox-inventory-v1`), el carrito en `nexshop-cart-v1` y las órdenes en `nexshop-orders-v1`.

## Arquitectura Feature-Sliced Design (FSD)
Verificada estrictamente por `eslint.config.js` (`createFsdConfig({ enforceFsd: true })`):

- `src/main.tsx`: orden obligatorio de imports (`@portfolio/shared/zod` primero, `@portfolio/ui/styles` —que incluye Plus Jakarta Sans—, `restoreSpaPath`, montaje de `<App />`). No importa fuentes propias.
- `src/app/`: `App.tsx` (`ErrorBoundary`, `QueryClientProvider`, `BrowserRouter`, carga diferida `lazy` + `Suspense` para `/checkout` y `/admin`) y `demo.ts` (solo el clima simulado).
- `src/pages/`: un slice por página: `catalog`, `product-detail`, `checkout`, `orders`, `admin`, `not-found`.
- `src/widgets/`: `nexshop-layout` (`NexShopLayout` y `CartDrawer`) y `weather-promo-banner`. `NexShopLayout` llama a `usePageFocus(pathname, "NexShop")` de `@portfolio/ui` (título y foco por ruta).
- `src/features/`:
  - `cart`: store Zustand v5 persistido (`nexshop-cart-v1`), control de stock, cupones (`WELCOME10` 10 %, `SAVE5` $5, `VIP20` 20 %), envío gratis desde `$50`.
  - `checkout`: validación Zod v4 (Luhn, `MM/YY` futura, `CVC` 3–4 dígitos), creación de orden sin persistir jamás PAN ni CVC.
  - `admin-inventory`: CRUD de inventario y transiciones validadas de órdenes (`pending` -> `confirmed` -> `shipped` -> `delivered` / `cancelled`), etiquetado como "Demo Sandbox (local)" (`ADMIN_DEMO_NOTICE`).
  - `weather-merchandising`: función pura `getWeatherMerchandising(weather, products)` que recomienda categorías/productos y emite aviso logístico dinámico de envío.
- `src/entities/`:
  - `product`: tipos, esquemas Zod v4, `createSandboxProductRepository` (catálogo local + overlay de `localStorage`) y `ProductCard`.
  - `order`: tipos, esquemas Zod v4, grafo de transiciones permitidas y store Zustand v5 (`nexshop-orders-v1`).
- `src/shared/`: `lib/queryClient.ts`, `lib/format.ts`, `index.ts`.

## Reglas de seguridad no negociables
1. **Sin autenticación real:** la demo no tiene cuentas ni roles. `/admin` no tiene control de acceso y debe mantener el aviso de Demo Sandbox (`ADMIN_DEMO_NOTICE`).
2. **Validación Zod v4 en todas las fronteras:** formularios CRUD, cupones, checkout y el contrato de producto (`productSchema`), incluido el catálogo local.
3. **Imágenes solo locales:** `isSafeProductImageUrl` solo admite `data:image/svg+xml`; cualquier otra URL se sustituye por el placeholder local (`SAFE_PRODUCT_PLACEHOLDER_URL`).
4. **Cero persistencia de datos sensibles de pago:** solo se guarda `cardLast4` (últimos 4 dígitos) en el pedido simulado; jamás el número completo ni el CVC.
5. **Estilos:** únicamente tokens semánticos Tailwind CSS v4 de `@portfolio/ui/styles` (nunca clases de paleta como `bg-blue-500` ni CSS personalizado).

## Comandos de verificación
```bash
pnpm --filter @portfolio/nexshop lint
pnpm --filter @portfolio/nexshop typecheck
pnpm --filter @portfolio/nexshop test:coverage
pnpm --filter @portfolio/nexshop build
```
