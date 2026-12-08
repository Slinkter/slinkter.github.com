# CLAUDE.md — Monorepo Portafolio Slinkter

Guía operativa para trabajar en `slinkter.github.com` (publicado en `https://slinkter.github.io/`).

## Comandos principales
Package manager: **pnpm** (Node `>=22.22.2`).
- `pnpm dev` — Levanta la portada original en `http://localhost:5173` (Vite 5 + middleware para servir `dist/projects/<app>/` compilados).
- `pnpm lint` — ESLint 10 (`--max-warnings 0`, reglas FSD) en los 3 paquetes y 4 apps + ESLint 9 (`--max-warnings 0`) en la portada raíz `src/`.
- `pnpm typecheck` — `tsc --noEmit` estricto (TypeScript 6) en los 3 paquetes y 4 apps.
- `pnpm test` / `pnpm test:coverage` — Vitest 5 + Testing Library + MSW (cobertura >= 80% en `entities/` y `features/`).
- `pnpm build` — Build unificado (`scripts/build-all.mjs`): portada raíz (Vite 5 + Tailwind 3) en `dist/` + 4 apps (Vite 8 + Tailwind 4) en `dist/projects/<app>/` + `dist/404.html`.
- `pnpm test:e2e` — Suite Playwright E2E contra el build unificado (`vite preview`), con bloqueo global de `*.run.app` / `cloudfunctions.net` para probar el formulario de contacto sin envíos reales.
- `pnpm check` — Ejecuta `lint`, `typecheck`, `test` y `build`.

## Arquitectura del monorepo y aislamiento de stacks
```text
src/               Portada raíz original (React 18, JS, Tailwind CSS v3, Vite 5, ESLint 9) + activos preservados (src/cv/, src/diplomado/)
apps/              4 apps modernas (React 19, TypeScript 6, Tailwind CSS v4, Vite 8, ESLint 10 FSD)
  devbites/        /projects/devbites/      (GitHub + TheMealDB + clima -> postre)
  pokeverse/       /projects/pokeverse/     (PokéAPI LRU + Rick and Morty + clima -> tipos)
  nexshop/         /projects/nexshop/       (E-commerce + Checkout + Admin + clima -> envío)
  socialgallery/   /projects/socialgallery/ (Personas + Posts + Carrusel + Gatos + clima por geo)
packages/          Paquetes compartidos (React 19, TypeScript 6, Vite 8, Vitest 5, ESLint 10, devDependencies propias)
  shared/          @portfolio/shared  (HTTP, AppError, LRU O(1), Zod jitless, CSP, storage, SPA path)
  ui/              @portfolio/ui      (tokens Tailwind v4 claro/oscuro, primitivos WCAG 2.2 AA, AppShell)
  weather/         @portfolio/weather (Open-Meteo sin API key, geolocalización on-demand + fallback Lima)
functions/         Firebase Cloud Functions de correo (preservado)
docs/              ADRs raíz (`docs/adr/`) y plan maestro (`docs/plan/PLAN.md`)
```

## Convenciones y límites (verificados por ESLint)
- **Apps demo sin red (ADR-0009):** ninguna app puede conectarse a servidores ni terceros. Los datos viven en `apps/<app>/src/app/demo.ts` (NexShop: catálogo local). No añadir APIs, SDKs remotos ni imágenes externas.
- **Aislamiento portada vs apps:** la portada raíz usa React 18 / Tailwind 3 (`tailwind.config.cjs` limitado a `./index.html` y `./src/**`) / PostCSS / Vite 5 / ESLint 9; las 4 apps usan `css: { postcss: { plugins: [] } }` y Tailwind v4 (`@tailwindcss/vite`); `eslint.fsd.mjs` usa aliases `@fsd/*` para no colisionar con ESLint 9 de la raíz.
- **Portada raíz (`src/`):** conservar el diseño y componentes originales del tag `backup-pre-portfolio-v2`; las 4 tarjetas de proyectos en `src/features/projects/data/projects.js` usan imports estáticos locales desde `src/assets/*.png`.
- **FSD estricto en cada app (`apps/*`):** `app -> pages -> widgets -> features -> entities -> shared`. Importaciones solo hacia abajo y únicamente por el `index.ts` público de cada slice.
- **Aislamiento de apps:** las apps importan desde `@portfolio/*`; nunca una app de otra.
- **TypeScript 6 (`~6.0.3`) en `apps/*` y `packages/*`:** `strict: true`, cero `any` (`@typescript-eslint/no-explicit-any: error`), ver ADR-0001.
- **Estilos en `apps/*` y `packages/*`:** solo Tailwind CSS v4 con tokens semánticos (`bg-canvas`, `bg-surface`, `text-content`…). Prohibido Material Tailwind y CSS ad-hoc.
- **Seguridad:** cero secretos en el repo; `import "@portfolio/shared/zod"` siempre como primera línea en `main.tsx` de las apps para CSP `jitless`.
- **Preservado:** nunca borrar `src/cv/`, `src/diplomado/`, `public/cv-luis-cueva.pdf` ni `functions/`.
