# NexShop — Tienda E-Commerce & Gestión Admin

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Aplicación SPA de comercio electrónico construida con **React 19**, **TypeScript estricto**, **Vite 8**, **Tailwind CSS v4 (tokens semánticos)**, **TanStack Query v5**, **Zustand v5** y **Zod v4**, bajo arquitectura **Feature-Sliced Design (FSD)**.

> Ruta de despliegue: `/projects/nexshop/`

## Características principales

- **Catálogo resiliente con adaptador intercambiable:**
  - En **Modo Demo Sandbox** (automático sin credenciales), consume `DummyJSON` (`/products?limit=24`) validado con Zod v4, con fallback automático a `FakeStore API` y respaldo determinista local ante caída de red.
  - En **Modo Firebase** (cuando se configuran `VITE_FIREBASE_API_KEY` y `VITE_FIREBASE_PROJECT_ID`), conmuta al adaptador Firestore con carga diferida (`import()`).
  - Búsqueda con debounce (300 ms), filtro por categoría, ordenación por precio/valoración, paginación incremental y vista de detalle `/product/:id` con galería segura `https://`.
- **Carrito persistido y cupones (`nexshop-cart-v1`):**
  - Drawer lateral accesible (`role="dialog"`, cierre con `Escape`, gestión de foco y anuncios `aria-live="polite"`).
  - Cantidades acotadas por stock real, barra de progreso de envío gratis desde **$50** y cupones validados con Zod v4 (`WELCOME10` 10%, `SAVE5` $5, `VIP20` 20%).
- **Checkout simulado seguro (`nexshop-orders-v1`):**
  - Validación pura con Zod v4: algoritmo de **Luhn**, expiración **`MM/YY` futura**, **`CVC` de 3–4 dígitos**, dirección completa y método alternativo de transferencia demo.
  - **Nunca persiste el número completo de tarjeta ni el CVC** (únicamente los últimos 4 dígitos enmascarados `•••• 1234`).
  - Descuento automático de stock e historial de pedidos en `/orders`.
- **Merchandising por clima (`@portfolio/weather`):**
  - Integra `<WeatherWidget />` (Lima por defecto; geolocalización únicamente bajo solicitud explícita del usuario).
  - Recomienda categorías y productos acordes al clima actual y muestra aviso dinámico de envío en catálogo y checkout (advertencia de posible demora 24 h ante lluvia/tormenta/nieve/niebla; envío estándar rápido ante cielo despejado/nublado/ventoso).
- **Panel de Administración (`/admin`) y seguridad:**
  - CRUD completo de productos (crear, editar, activar/desactivar, eliminar con confirmación) con validación Zod v4 y URLs estrictamente `https://`.
  - Gestión de ciclo de vida de pedidos (`pending` → `confirmed` → `shipped` → `delivered` / `cancelled`).
  - Modo Demo Sandbox claramente etiquetado sin selector de rol administrador en Firebase Auth; incluye `firestore.rules` con autorización basada en **Firebase Custom Claims** (`request.auth.token.admin == true`).

## Estructura FSD

```text
apps/nexshop/
├── docs/                  # Plan de trabajo, specs BDD y ADRs
├── firestore.rules        # Reglas estrictas de seguridad Firestore
├── .env.example           # Placeholders opcionales VITE_FIREBASE_*
└── src/
    ├── main.tsx           # Bootstrap Zod jitless, fuentes, estilos y restoreSpaPath
    ├── app/               # App.tsx (Providers, ErrorBoundary, BrowserRouter)
    ├── pages/             # CatalogPage, ProductDetailPage, CheckoutPage, OrdersPage, AdminPage, NotFoundPage
    ├── widgets/           # NexShopLayout, CartDrawer, WeatherPromoBanner
    ├── features/          # cart, checkout, admin-inventory, weather-merchandising
    ├── entities/          # product, order
    ├── shared/            # config/env.ts, lib/queryClient.ts, lib/format.ts
    └── test/              # setup.ts y handlers MSW (DummyJSON, FakeStore, Open-Meteo)
```

## Scripts disponibles

Desde la raíz del monorepo:

```bash
pnpm --filter @portfolio/nexshop dev
pnpm --filter @portfolio/nexshop lint
pnpm --filter @portfolio/nexshop typecheck
pnpm --filter @portfolio/nexshop test
pnpm --filter @portfolio/nexshop test:coverage
pnpm --filter @portfolio/nexshop build
```

## Configuración opcional de Firebase

Copia `.env.example` a `.env.local` y completa tus credenciales si deseas probar el adaptador Firestore junto con las reglas de `firestore.rules`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Sin archivo `.env`, NexShop funciona al 100% en **Modo Demo Sandbox**.
