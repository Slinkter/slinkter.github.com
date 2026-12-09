# DevBites — Guía de ingeniería (`apps/devbites`)

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## Comandos principales
Ejecutar desde la raíz del monorepo:
- `pnpm --filter @portfolio/devbites dev` — Servidor local Vite (`/projects/devbites/`).
- `pnpm --filter @portfolio/devbites lint` — ESLint 10 con reglas estrictas FSD (`--max-warnings 0`).
- `pnpm --filter @portfolio/devbites typecheck` — Verificación TypeScript 6 estricta (`tsc --noEmit`).
- `pnpm --filter @portfolio/devbites test` — Pruebas Vitest + Testing Library + MSW.
- `pnpm --filter @portfolio/devbites test:coverage` — Cobertura V8 (`>= 80%` en `src/entities/` y `src/features/`).
- `pnpm --filter @portfolio/devbites build` — Compilación de producción con CSP estricta.

## Arquitectura Feature-Sliced Design (FSD)
Capas ordenadas de arriba hacia abajo (`eslint.config.js` bloquea violaciones):
- `src/app/` — `App.tsx` (`QueryClientProvider`, `ErrorBoundary`, `BrowserRouter` con `basename={import.meta.env.BASE_URL}`) y `demo.ts` (datos locales).
- `src/pages/` — un slice por página: `home`, `recipe-detail`, `favorites`, `not-found`.
- `src/widgets/` — `devbites-header` (`AppShell` + `WeatherWidget`), `developer-bento`, `recipe-explorer`.
- `src/features/` — `github-search`, `recommendations` (Zustand v5 + `readStorage`/`writeStorage`), `weather-pairing`.
- `src/entities/` — `developer` (formato GitHub REST + Zod v4 + LRU de 30 min, respaldo en `devbites:gh-cache:v1`) y `recipe` (formato TheMealDB + Zod v4).
- `src/shared/` — `config/api.ts`, `lib/queryClient.ts`, `lib/formatDate.ts`. El debounce es `useDebouncedValue` de `@portfolio/ui`.

## Convenciones y límites obligatorios
- Primera línea de `src/main.tsx`: `import "@portfolio/shared/zod";` (modo `jitless` compatible con CSP).
- Restaurar rutas SPA con `restoreSpaPath(import.meta.env.BASE_URL)` antes de montar `<App />`.
- TypeScript estricto con **cero `any`**.
- Estilos exclusivamente con **tokens semánticos** de Tailwind CSS v4 (`@portfolio/ui/styles`: `bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`, etc.; ver `packages/ui/src/styles/tokens.css`); prohibidas clases de paleta cruda (`bg-blue-500`, `text-gray-600`).
- Tipografía: Plus Jakarta Sans, que llega con `@portfolio/ui/styles`.
- Cambios de ruta: el header (`DevBitesHeader`) llama a `usePageFocus(pathname, "DevBites")` de `@portfolio/ui` para actualizar el título y mover el foco al `h1`.
- Sin red (ADR-0009): `installDemoTransport(demoRoutes)` en `main.tsx` sustituye `fetch`. Las respuestas se validan con Zod v4 y las URL con `isSafeHttpUrl`.
- Prohibido importar desde otras apps (`apps/*`); compartir código únicamente vía `@portfolio/{shared,ui,weather}`.
- Nunca invocar `navigator.geolocation` al montar; el clima inicia siempre en Lima, Perú vía `@portfolio/weather`.
