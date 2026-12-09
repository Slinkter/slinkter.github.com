# Plan de Trabajo — NexShop (`apps/nexshop`)

> **Documento histórico:** el plan está terminado y no se actualiza. Los nombres de archivos, claves y servicios pueden no coincidir con el código actual; para eso consulta el `README.md` y el `CLAUDE.md` de la app. Desde el ADR-0009 las demos no usan la red.

> Ruta de despliegue: `/projects/nexshop/` · Referencias: `docs/specs/01`–`04`, `docs/adr/0001`–`0002`.

## Fase A — Cimientos, FSD y Configuración del Paquete
- [x] Crear `apps/nexshop/package.json` con dependencias alineadas al monorepo (`@portfolio/shared`, `@portfolio/ui`, `@portfolio/weather`, React 19, React Router v7, TanStack Query v5, Zustand v5, Zod v4, Lucide React) y scripts `lint`, `typecheck`, `test`, `build`.
- [x] Configurar `vite.config.ts` con `base: "/projects/nexshop/"`, Tailwind CSS v4 y alias `@/*` internos respetando fronteras FSD.
- [x] Configurar `tsconfig.json` estricto (`strict: true`, cero `any`) heredando de `tsconfig.base.json`.
- [x] Crear punto de entrada `src/main.tsx` con `restoreSpaPath()` de `@portfolio/shared`, configuración Zod `jitless` y `<AppShell />` de `@portfolio/ui`.
- [x] Definir enrutamiento SPA en `src/app/App.tsx` (`/`, `/product/:id`, `/checkout`, `/orders`, `/admin`, fallback `*`) con carga diferida (`lazy` + `Suspense`) para vistas secundarias (`/admin`, `/checkout`).

## Fase B — Dominio, Esquemas Zod, Repositorios Duales y Seguridad
- [x] Crear `src/shared/config/env.ts` con validación Zod v4 de variables `VITE_FIREBASE_*` y conmutación automática a modo `"sandbox"` o `"firebase"`.
- [x] Definir entidades en `src/entities/product` y `src/entities/order` con esquemas Zod v4 (`https://` obligatorio en URLs de imagen con `isSafeHttpUrl`) e interfaces de repositorio + barrels `index.ts`.
- [x] Implementar adaptador Sandbox en `src/entities/product/api/productRepository.ts` (DummyJSON + fallback automático a FakeStore y catálogo determinista local + overlay CRUD en `localStorage` versionado).
- [x] Implementar adaptador Firebase opcional (`products`) con lazy initialization cuando `mode === "firebase"`.
- [x] Garantizar modo Demo Sandbox claramente etiquetado en `src/features/admin-inventory` sin selector de rol `admin` en Firebase Auth (autorización por Custom Claims en modo Firebase).
- [x] Redactar y versionar `apps/nexshop/firestore.rules` prohibiendo autoasignación de `role: "admin"`, restringiendo `orders` por dueño/admin y denegando por defecto cualquier otra ruta, junto con `.env.example` vacío.

## Fase C — Catálogo, Búsqueda, Carrito y Checkout Simulado
- [x] Implementar `CatalogPage` y `ProductDetailPage` (hooks TanStack Query, búsqueda con debounce, filtro por categoría, ordenación precio/rating, paginación incremental, tarjetas accesibles y detalle de producto con galería `https://` segura).
- [x] Implementar `features/cart` y `widgets/CartDrawer` (store Zustand v5 `nexshop-cart-v1` acotado por stock, cupones `WELCOME10`/`SAVE5`/`VIP20`, envío gratis desde $50, drawer accesible con `Escape`, foco y `aria-live="polite"`).
- [x] Implementar `features/checkout` y `pages/CheckoutPage` con Zod v4: validación Luhn, `MM/YY` futura, `CVC` 3–4 dígitos, sin persistir PAN ni CVC, generación de orden en `nexshop-orders-v1` y descuento de stock.
- [x] Implementar confirmación de checkout y `pages/OrdersPage` con manejo completo de estados (`StateBoundary`, `EmptyState`, `ErrorState`, `Skeleton`).

## Fase D — Clima (`@portfolio/weather`) y Panel de Administración
- [x] Implementar `features/weather-merchandising` con función pura `getWeatherMerchandising(weather)` de mapeo condición WMO -> categorías/productos sugeridos y cálculo de aviso logístico de envío.
- [x] Integrar `<WeatherWidget />` en `NexShopLayout`, `<WeatherPromoBanner />` en el catálogo y aviso dinámico de envío en el checkout, preservando privacidad (Lima por defecto + solicitud explícita).
- [x] Implementar `pages/AdminPage` y `features/admin-inventory`: banner de modo Demo Sandbox / guardia estricto en Firebase, tabla de inventario, modal CRUD de productos con validación Zod (`https://`) y confirmación de borrado accesible.
- [x] Implementar pestaña de gestión de pedidos en `/admin` con transiciones de estado validadas (`pending` -> `confirmed` -> `shipped` -> `delivered` / `cancelled`).

## Fase E — Pruebas, Calidad y Documentación
- [x] Escribir pruebas unitarias y de integración con Vitest + Testing Library + MSW (catálogo DummyJSON + fallback FakeStore + respaldo local, carrito, Luhn/MMYY/CVC/cupones, weather merchandising, CRUD admin y flujos UI) superando `>= 80%` de cobertura en `src/entities/` y `src/features/`.
- [x] Verificar cumplimiento WCAG 2.2 AA (navegación por teclado, contraste tokens de `@portfolio/ui` claro/oscuro, `aria-label`, `aria-live`, foco en modales/drawers).
- [x] Ejecutar `pnpm --filter @portfolio/nexshop lint`, `typecheck`, `test:coverage` y `build` con cero errores y cero advertencias.
- [x] Redactar `apps/nexshop/README.md` y `apps/nexshop/CLAUDE.md` en español.
- [x] Prueba E2E Playwright a nivel monorepo y retiro de `apps/nexcommerce` (coordinado fuera de `apps/nexshop` en fase global del monorepo).
