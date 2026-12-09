# Plan de Trabajo por Fases — Monorepo Portafolio Slinkter

> Lo que falta por hacer está en [PENDIENTES.md](./PENDIENTES.md).

## Fase 0 — Auditoría y respaldo
- [x] Verificar herramientas (`gh`, `git`, `node`, `pnpm`) y espacio en disco
- [x] Crear respaldos locales (excluyendo `.env*` y `node_modules`) y `git bundle`
- [x] Crear 13 mirror clones en `_respaldos/mirrors/` y verificar conectividad
- [x] Auditar ramas, CI, `pnpm-workspace.yaml` y GitHub Pages de los 13 repos
- [x] Comparar 6 apps actuales vs 12 repos y emitir `_informes/FASE_0.md`

## Fase 1 — Reparación local de Git y CI
- [x] Sincronizar `main` vía `fast-forward` en repos `03`–`09` y `12`
- [x] Rescatar commits no fusionados de `myprojectapi11` sin perder historial
- [x] Corregir `pnpm-workspace.yaml` en ramas locales `fix/pnpm-workspace-ci` (`08`, `09`, `12`)
- [x] Documentar acciones remotas pendientes en `_informes/FASE_1.md`

## Fase 2 — Diseño (Specs, ADRs y planes por proyecto)
- [x] Crear rama y tag de respaldo de `main` y rama de trabajo `feat/portfolio-v2`
- [x] Redactar ADRs raíz (`docs/adr/0001`–`0005`)
- [x] Redactar specs, ADRs y `docs/plan/PLAN.md` de `DevBites`
- [x] Redactar specs, ADRs y `docs/plan/PLAN.md` de `PokeVerse`
- [x] Redactar specs, ADRs y `docs/plan/PLAN.md` de `NexShop`
- [x] Redactar specs, ADRs y `docs/plan/PLAN.md` de `SocialGallery`

## Fase 3 — Base común del monorepo
- [x] Configurar `pnpm-workspace.yaml`, `package.json`, `tsconfig.base.json` y `eslint.config.js` con fronteras FSD
- [x] Construir `packages/shared` (HTTP client, `AppError`, LRU cache, Zod config, `cn`, SPA path restore) + tests
- [x] Construir `packages/ui` (tokens Tailwind v4 claro/oscuro, primitivos WCAG 2.2 AA, `AppShell`) + tests de contraste
- [x] Construir `packages/weather` (repositorio Open-Meteo, geolocalización on-demand + fallback Lima, `WeatherWidget`, `useWeather`) + tests MSW
- [x] Configurar hooks Husky (lint, typecheck, test) y verificar base común en verde

## Fase 4 — Construcción de las 4 apps (en paralelo)
- [x] Construir y verificar `apps/devbites` (lint, typecheck, >=80% coverage, build) y retirar `gitpulse` + `food-recipe`
- [x] Construir y verificar `apps/pokeverse` (lint, typecheck, >=80% coverage, build) y retirar `pokedex`
- [x] Construir y verificar `apps/nexshop` (lint, typecheck, >=80% coverage, build, `firestore.rules`) y retirar `nexcommerce`
- [x] Construir y verificar `apps/socialgallery` (lint, typecheck, >=80% coverage, build) y retirar `cat-gallery` + `workspace-crm`

## Fase 5 — Portada, QA integral e informes
- [x] Preservar/restaurar la portada raíz original (`/`) desde `backup-pre-portfolio-v2` (React 18 / Tailwind 3 / Vite 5 / ESLint 9 aislada) y reemplazar únicamente `projectBasics` (6 → 4 apps) con capturas reales locales en `src/assets/`, manteniendo `src/cv`, `src/diplomado`, `public/cv-luis-cueva.pdf` y `functions/`
- [x] Unificar `scripts/build-all.mjs`, `404.html` SPA redirect y `.github/workflows/deploy.yml`
- [x] Ejecutar `pnpm install --frozen-lockfile` (copia limpia), `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` en todo el monorepo
- [x] Ejecutar tests E2E de Playwright en portada (incluyendo formulario de contacto y rastreador originales sin envío real) y en las 4 apps (incluyendo clima, vista móvil y recarga de rutas)
- [x] Escribir `CLAUDE.md` y `README.md` en raíz y en cada app + propuesta de commit local sin push e informes finales

## Fase 6 — Portada unificada y design system único (ADR-0010 a 0013)
> Reemplaza lo que la Fase 5 decía sobre conservar la portada en React 18 / Tailwind 3.
- [x] ADR-0010 a 0013, spec P-03 y `apps/portfolio/CLAUDE.md`
- [x] Design system único en `packages/ui` y CSP configurable en `packages/shared`
- [x] Migrar la portada a `apps/portfolio` y retirar `src/` de la raíz
- [x] Las 4 demos adoptan el design system; pruebas de accesibilidad con axe
- [x] Documentación actualizada (incluye ADR-0014 para `npm` en `functions/`)
- [x] Backend probado en emuladores y desplegado en `slinkterdev` (verificado con `contact-live`)

## Fase 7 — Purga y orden (ADR-0017)
- [x] Inventario ([PURGA-INVENTARIO.md](../handoff/PURGA-INVENTARIO.md))
- [x] Borrar archivos, código y dependencia sin uso
- [x] Organizar `pages/` y `widgets/` por slice
- [x] Compartir `useDebouncedValue` en `@portfolio/ui`
- [x] Actualizar la documentación
