# Plan de Trabajo — DevBites (`apps/devbites`)

> **Documento histórico:** el plan está terminado y no se actualiza. Los nombres de archivos, claves y servicios pueden no coincidir con el código actual; para eso consulta el `README.md` y el `CLAUDE.md` de la app. Desde el ADR-0009 las demos no usan la red.

> **Ruta base de despliegue:** `/projects/devbites/`  
> **Stack obligatorio:** React 19 + TypeScript 6 estricto (`zero any`) + Vite 8 + Tailwind CSS v4 (tokens de `@portfolio/ui`) + TanStack Query v5 + Zustand v5 + Zod v4 (`jitless`) + React Router v7 + `@portfolio/{shared,ui,weather}`.

---

## Fase A — Base FSD y rutas
- [x] Configurar `apps/devbites/package.json` (`@portfolio/devbites`) con scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:coverage` y dependencias `@portfolio/shared`, `@portfolio/ui`, `@portfolio/weather`.
- [x] Configurar `tsconfig.json` (heredando `tsconfig.base.json` con `strict: true`) y `vite.config.ts` (`base: "/projects/devbites/"`, alias FSD `@/*` y soporte Tailwind v4).
- [x] Configurar `vitest.config.ts` (jsdom, setup Testing Library + MSW, umbrales de cobertura `>= 80%` en `entities/` y `features/`) y `index.html` con metadatos en español.
- [x] Crear estructura FSD estricta en `src/`: `app/`, `pages/`, `widgets/`, `features/`, `entities/`, `shared/`, garantizando archivos públicos `index.ts` por slice.
- [x] Configurar `src/main.tsx` ejecutando `restoreSpaPath()` (desde `@portfolio/shared`) antes de montar `BrowserRouter` con `basename={import.meta.env.BASE_URL}`.
- [x] Configurar `src/app/App.tsx` con `QueryClientProvider`, `ErrorBoundary`, `AppShell` de `@portfolio/ui` y rutas: `/`, `/dev/:username`, `/recipe/:id`, `/recipes/:id`, `/favorites` y fallback `*`.

## Fase B — Entities y repositorios con Zod/MSW
- [x] Implementar `entities/developer/model/schema.ts` con esquemas Zod v4 (`GitHubUserSchema`, `GitHubSearchResponseSchema`, `GitHubRepoSchema`) y `GITHUB_USERNAME_REGEX` / `isValidGithubUsername`.
- [x] Implementar adaptadores (`toDeveloperProfile`, `toDeveloperRepo`, `toDeveloperSummary`) y tipos de dominio estrictos en `entities/developer/model/`.
- [x] Implementar `entities/developer/api/developerRepository.ts` usando `createHttpClient`, lectura de cabeceras `X-RateLimit-Remaining` / `X-RateLimit-Reset`, caché LRU en memoria + respaldo en `localStorage` (TTL 30 min) y mapeo a `AppError` (`rateLimit`, `notFound`, `validation`).
- [x] Implementar hooks TanStack Query en `entities/developer/api/queries.ts` (`useDeveloperSearchQuery`, `useDeveloperProfileQuery`, `useDeveloperReposQuery`) con `staleTime: 15 min` y sin reintentos en errores `4xx`.
- [x] Implementar `entities/recipe/model/schema.ts` normalizando `strIngredient1..20` / `strMeasure1..20` de TheMealDB y validando URLs seguras (`sourceUrl`, `videoUrl`) con `isSafeHttpUrl`.
- [x] Implementar `entities/recipe/api/recipeRepository.ts` detrás del contrato `RecipeRepository` y hooks TanStack Query (`useRecipesByCategoryQuery`, `useDessertRecipesQuery`, `useRecipeSearchQuery`, `useRecipeDetailQuery`).
- [x] Crear handlers y fixtures MSW en `src/test/handlers.ts` para GitHub API (200, 404, 403/429 rate-limit), TheMealDB API (categoría `Dessert`, búsqueda, detalle) y Open-Meteo API.

## Fase C — Features y estado Zustand
- [x] Implementar `features/github-search`: input de búsqueda con debounce (`350 ms`), validación previa con `isValidGithubUsername`, perfiles sugeridos y componente `RateLimitBanner` de aviso claro ante rate-limit.
- [x] Implementar explorador de recetas (`RecipeExplorerWidget` + `RecipeDetailPage`): búsqueda con debounce sincronizada con URL (`?q=`, `?category=`), chips de categorías rápidas (`Dessert`, `Cake`, `Chocolate`, `Pie`, `Tart`, `Ice Cream`), checklist interactiva de ingredientes con progreso y enlace seguro a fuente original.
- [x] Implementar `features/recommendations`: store Zustand v5 (`useRecommendationsStore`) persistido con `readStorage`/`writeStorage` (`devbites-recommendations-v1`), validación de nota (<= 120 caracteres) y botones de favorito / recomendar postre.
- [x] Implementar `features/weather-pairing`: funciones puras `getDessertPairingForWeather` (`>= 23 °C` fresco vs `< 23 °C` o lluvia/tormenta reconfortante) y `pickWeatherSuggestedRecipe`, más componente `WeatherDessertBanner` conectado a `useWeather()` de `@portfolio/weather`.

## Fase D — Widgets, páginas y clima
- [x] Implementar `widgets/DevBitesHeader.tsx` integrado en `AppShell` con enlaces (`Inicio`, `Favoritos`), contador reactivo de favoritos y `ThemeToggleButton`.
- [x] Integrar `<WeatherWidget />` (`@portfolio/weather` con fallback Lima y geolocalización bajo demanda) y `<WeatherDessertBanner />` con tarjeta de postre sugerido según temperatura actual.
- [x] Implementar `widgets/DeveloperBentoWidget.tsx` (Bento Grid de perfil + métricas + repositorios recientes + postres recomendados).
- [x] Implementar `widgets/RecipeExplorerWidget.tsx` y `pages/RecipeDetailPage.tsx` con estados `loading` (skeletons), `empty` y `error` accesibles.
- [x] Implementar páginas completas (`HomePage`, `RecipeDetailPage`, `FavoritesPage`, `NotFoundPage`) con diseño responsive y tokens semánticos de `@portfolio/ui` claro/oscuro.
- [x] Verificar paridad funcional respecto a `apps/gitpulse` y `apps/food-recipe` para habilitar su retiro limpio en Fase 4.

## Fase E — Pruebas >=80%, A11y y build
- [x] Escribir pruebas unitarias de adaptadores Zod, caché/rate-limit de GitHub, checklist de ingredientes, store Zustand persistido y lógica `weather-pairing`.
- [x] Escribir pruebas de integración con Testing Library + MSW para los flujos principales y estados `loading`/`empty`/`error`/`rate-limited`.
- [x] Verificar cobertura `>= 80%` en `entities/` y `features/` mediante `pnpm --filter @portfolio/devbites test:coverage`.
- [x] Escribir prueba E2E con Playwright cubriendo flujo completo (Fase 5 — E2E externo del monorepo).
- [x] Auditar accesibilidad WCAG 2.2 AA (navegación por teclado, foco visible, `aria-live`, etiquetas de checklist y contraste claro/oscuro de `@portfolio/ui`).
- [x] Ejecutar y verificar en verde `pnpm lint` (`--max-warnings 0`, reglas FSD), `pnpm typecheck`, `pnpm test:coverage` y `pnpm build` (CSP sin scripts inline).
