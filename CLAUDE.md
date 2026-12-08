# CLAUDE.md — Monorepo Portafolio Slinkter

Guía operativa para trabajar en `slinkter.github.com` (publicado en `https://slinkter.github.io/`).

## Comandos principales
Package manager: **pnpm** (Node `>=22.22.2`).
- `pnpm dev` — Levanta la portada (`apps/portfolio`) en `http://localhost:5173`. Los enlaces a demos usan lo compilado en `dist/projects/` (ejecuta antes `pnpm build`); para editar una demo, `pnpm --filter @portfolio/<app> dev`.
- `pnpm lint` — ESLint 10 (`--max-warnings 0`, reglas FSD) en todos los paquetes y apps.
- `pnpm typecheck` — `tsc --noEmit` estricto (TypeScript 6).
- `pnpm test` / `pnpm test:coverage` — Vitest 5 + Testing Library (cobertura >= 80% en `entities/` y `features/`).
- `node --test functions/test/*.test.js` — Pruebas del backend (fuera del workspace).
- `pnpm build` — Build unificado (`scripts/build-all.mjs`): portada en `dist/` + 4 demos en `dist/projects/<app>/` + `dist/404.html`.
- `pnpm preview` — Sirve `dist/` como GitHub Pages (`scripts/serve-dist.mjs`).
- `pnpm test:e2e` — Build + Playwright (portada, demos y accesibilidad con axe). El formulario se prueba con mocks; `e2e/contact-live.spec.ts` solo corre con `LIVE_CONTACT=1` y envía correos reales.
- `pnpm check` — `lint`, `typecheck`, `test` y `build`.

## Arquitectura del monorepo (un solo stack, ADR-0010)
```text
apps/              React 19, TypeScript 6, Tailwind CSS v4, Vite 8, ESLint 10 FSD
  portfolio/       /                        (portada: hero, habilidades, proyectos, contacto, rastreador)
  devbites/        /projects/devbites/      (GitHub + TheMealDB + clima -> postre)
  pokeverse/       /projects/pokeverse/     (PokéAPI LRU + Rick and Morty + clima -> tipos)
  nexshop/         /projects/nexshop/       (E-commerce + Checkout + Admin + clima -> envío)
  socialgallery/   /projects/socialgallery/ (Personas + Posts + Carrusel + Gatos + clima por geo)
packages/
  shared/          @portfolio/shared  (HTTP, AppError, LRU O(1), Zod jitless, CSP, storage, SPA path)
  ui/              @portfolio/ui      (design system único, ADR-0011: tokens, componentes, iconos de marca)
  weather/         @portfolio/weather (Open-Meteo sin API key, geolocalización on-demand + fallback Lima)
functions/         Firebase Cloud Functions de correo (fuera del workspace, lockfile propio)
public/            404-redirect.js (se copia a dist/)
docs/              ADRs (`docs/adr/`), specs (`docs/specs/`) plan (`docs/plan/PLAN.md`) y pendientes (`docs/plan/PENDIENTES.md`)
```

## Convenciones y límites (verificados por ESLint)
- **Demos sin red (ADR-0009):** las 4 demos no se conectan a servidores ni terceros. Los datos viven en `apps/<app>/src/app/demo.ts` (NexShop: catálogo local). No añadir APIs, SDKs remotos ni imágenes externas.
- **Red de la portada (ADR-0013):** solo hacia sus Cloud Functions (`VITE_API_URL`, `VITE_STATUS_URL`), declaradas en la CSP.
- **FSD estricto en cada app:** `app -> pages -> widgets -> features -> entities -> shared`. Importaciones solo hacia abajo y por el `index.ts` público de cada slice.
- **Aislamiento de apps:** importan desde `@portfolio/*`; nunca una app de otra.
- **TypeScript 6 (`~6.0.3`):** `strict: true`, cero `any`, ver ADR-0001.
- **Estilos (ADR-0011):** solo Tailwind CSS v4 con los tokens de `@portfolio/ui` (`bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`…). Tipografía Plus Jakarta Sans. Prohibidas las clases de paleta cruda, Material Tailwind y CSS ad-hoc.
- **Movimiento e iconos (ADR-0012):** CSS y `Reveal`; `lucide-react` y SVG de marca en `@portfolio/ui`. Sin `motion` ni `react-icons`.
- **Accesibilidad:** WCAG 2.2 AA en claro y oscuro; `e2e/a11y.spec.ts` no admite violaciones graves ni críticas.
- **Seguridad:** cero secretos en el repo; `import "@portfolio/shared/zod"` como primera línea en cada `main.tsx`.
- **Preservado:** nunca borrar `apps/portfolio/src/cv/`, `apps/portfolio/src/diplomado/`, `apps/portfolio/public/cv-luis-cueva.pdf`, `apps/portfolio/src/assets/_original-png/`, `apps/portfolio/src/assets/_sin-uso/` ni `functions/`.
