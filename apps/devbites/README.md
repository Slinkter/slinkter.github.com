# DevBites — Perfiles GitHub & Postres según el Clima

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

Aplicación frontend estática desplegada en **`/projects/devbites/`** con perfiles de ejemplo al estilo GitHub en **Bento Grid**, un explorador de **postres y recetas** y **maridaje según el clima** (simulado).

## Funcionalidades principales
- **Perfiles de ejemplo (`entities/developer` + `features/github-search`)**:
  - Búsqueda incremental con debounce (`350 ms`) y validación previa con la expresión regular oficial de GitHub (`GITHUB_USERNAME_REGEX`).
  - Caché LRU en memoria y respaldo en `localStorage` (TTL de 30 minutos) más `staleTime` de 15 minutos en TanStack Query v5.
  - Manejo explícito de rate-limit (`403`/`429`) con hora legible de restablecimiento y degradación elegante a datos cacheados si existen.
  - Vista **Bento Grid** con avatar, biografía, métricas públicas y hasta 6 repositorios recientes.
- **Explorador de postres y recetas (`entities/recipe` + `widgets/recipe-explorer`)**:
  - Catálogo local con el formato de TheMealDB (ver [ADR-0001](docs/adr/0001-themealdb-recipe-adapter.md)).
  - Chips de acceso rápido (`Dessert`, `Cake`, `Chocolate`, `Pie`, `Tart`, `Ice Cream`) y búsqueda sincronizada con la URL (`?q=`, `?category=`).
  - Detalle de receta (`/recipe/:id`) con **checklist interactiva de ingredientes** con progreso y enlaces externos validados con `isSafeHttpUrl`.
- **Favoritos y recomendaciones por desarrollador (`features/recommendations`)**:
  - Store Zustand v5 persistido con `readStorage`/`writeStorage` (`devbites-recommendations-v1`) validado con Zod v4.
  - Contador reactivo de favoritos en la barra de navegación y vista dedicada `/favorites` agrupada por `@username`.
- **Maridaje por clima (`features/weather-pairing` + `@portfolio/weather`)**:
  - `<WeatherWidget />` y `useWeather()` con Lima, Perú por defecto y geolocalización solo bajo demanda.
  - Reglas puras: `>= 23 °C` (sin lluvia/tormenta/nieve/niebla) sugiere postres frescos (`ice cream` / `cheesecake`); `< 23 °C` o clima lluvioso sugiere postres horneados/reconfortantes (`chocolate` / `cake`).

## Stack técnico
- **React 19** + **TypeScript 6** (`strict: true`, cero `any`) + **Vite 8**
- **Tailwind CSS v4** con tokens semánticos claro/oscuro (`@portfolio/ui`: `bg-surface-base`, `text-content-main`, `bg-brand-primary`…) y tipografía Plus Jakarta Sans
- **TanStack Query v5** + **Zustand v5** + **Zod v4 (`jitless`)** + **React Router v7**
- **Vitest** + **Testing Library** + **MSW v2** + **ESLint 10 (FSD)**

## Decisiones de arquitectura
- [ADR-0001 — Adaptador TheMealDB frente a Forkify v1](docs/adr/0001-themealdb-recipe-adapter.md)
- [ADR-0002 — Caché multicapa y manejo de rate-limit en GitHub sin token](docs/adr/0002-github-unauthenticated-caching.md)
- Especificaciones funcionales en [`docs/specs/`](docs/specs/01-github-profile.md) y plan de trabajo en [`docs/plan/PLAN.md`](docs/plan/PLAN.md).
