# DevBites — Guía de ingeniería (`apps/devbites`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Comandos principales
Ejecutar desde la raíz del monorepo (`/Users/ljcr/Documents/GitHub/slinkter.github.com`):
- `pnpm --filter @portfolio/devbites dev` — Servidor local Vite (`/projects/devbites/`).
- `pnpm --filter @portfolio/devbites lint` — ESLint 10 con reglas estrictas FSD (`--max-warnings 0`).
- `pnpm --filter @portfolio/devbites typecheck` — Verificación TypeScript 6 estricta (`tsc --noEmit`).
- `pnpm --filter @portfolio/devbites test` — Pruebas Vitest + Testing Library + MSW.
- `pnpm --filter @portfolio/devbites test:coverage` — Cobertura V8 (`>= 80%` en `src/entities/` y `src/features/`).
- `pnpm --filter @portfolio/devbites build` — Compilación de producción con CSP estricta.

## Arquitectura Feature-Sliced Design (FSD)
Capas ordenadas de arriba hacia abajo (`eslint.config.js` bloquea violaciones):
- `src/app/` — `App.tsx` (`QueryClientProvider`, `ErrorBoundary`, `BrowserRouter` con `basename={import.meta.env.BASE_URL}`).
- `src/pages/` — `HomePage`, `RecipeDetailPage`, `FavoritesPage`, `NotFoundPage`.
- `src/widgets/` — `DevBitesHeader` (`AppShell` + `WeatherWidget`), `DeveloperBentoWidget`, `RecipeExplorerWidget`.
- `src/features/` — `github-search`, `recommendations` (Zustand v5 + `readStorage`/`writeStorage`), `weather-pairing`.
- `src/entities/` — `developer` (GitHub REST API + Zod v4 + LRU 30 min) y `recipe` (TheMealDB API + Zod v4).
- `src/shared/` — Configuración de APIs (`config/api.ts`), `queryClient.ts`, utilidades puras (`formatDate.ts`, `useDebouncedValue.ts`).

## Convenciones y límites obligatorios
- Primera línea de `src/main.tsx`: `import "@portfolio/shared/zod";` (modo `jitless` compatible con CSP).
- Restaurar rutas SPA con `restoreSpaPath(import.meta.env.BASE_URL)` antes de montar `<App />`.
- TypeScript estricto con **cero `any`**.
- Estilos exclusivamente con **tokens semánticos** de Tailwind CSS v4 (`@portfolio/ui/styles`: `bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`, etc.; ver `packages/ui/src/styles/tokens.css`); prohibidas clases de paleta cruda (`bg-blue-500`, `text-gray-600`).
- Tipografía: Plus Jakarta Sans, que llega con `@portfolio/ui/styles`.
- Cambios de ruta: el header (`DevBitesHeader`) llama a `usePageFocus(pathname, "DevBites")` de `@portfolio/ui` para actualizar el título y mover el foco al `h1`.
- Ningún token ni secreto de GitHub en cliente; todo endpoint externo validado con Zod v4 y URLs verificadas con `isSafeHttpUrl`.
- Prohibido importar desde otras apps (`apps/*`); compartir código únicamente vía `@portfolio/{shared,ui,weather}`.
- Nunca invocar `navigator.geolocation` al montar; el clima inicia siempre en Lima, Perú vía `@portfolio/weather`.
