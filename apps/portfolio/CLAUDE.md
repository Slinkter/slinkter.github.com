# Portada — Guía de ingeniería (`apps/portfolio`)

> **Estado:** migración terminada. La portada vive en `apps/portfolio` (la antigua `src/` de la raíz ya no existe).

## Spec de inicio
- **Spec P-03 — Inicialización de `apps/portfolio`:** `docs/specs/03-portfolio-init.md`. Es la referencia de contratos, anclas, ids, criterios Given/When/Then y estados. Antes de cambiar comportamiento visible, actualiza la spec.
- **Spec P-01 — Portada:** `docs/specs/01-portada.md` (comportamiento de la portada).
- **Spec P-02 — Contacto:** `docs/specs/02-contacto.md` (contrato del formulario y el rastreador).

## ADR vigentes para esta app
- **ADR-0010:** la portada vive en `apps/portfolio` con el stack del monorepo (reemplaza ADR-0008).
- **ADR-0011:** design system único; tokens y tipografía de la portada en `@portfolio/ui`.
- **ADR-0012:** animaciones con CSS y `Reveal`; iconos con `lucide-react` y SVG de marca propios. Sin `motion` ni `react-icons`.
- **ADR-0013:** `createCspPlugin` con `connectSrc` para las Cloud Functions.
- **ADR-0002:** FSD estricto; **ADR-0001:** TypeScript 6 estricto; **ADR-0005:** stack base.
- **ADR-0009:** las demos no tienen red; esta portada sí, solo hacia sus Cloud Functions.

## Comandos (desde la raíz del monorepo)
- `pnpm --filter @portfolio/portfolio dev` — servidor local Vite (`/`).
- `pnpm --filter @portfolio/portfolio lint` — ESLint 10 con FSD (`--max-warnings 0`).
- `pnpm --filter @portfolio/portfolio typecheck` — TypeScript 6 estricto.
- `pnpm --filter @portfolio/portfolio test` / `test:coverage` — Vitest + Testing Library (umbral de cobertura en `entities/` y `features/`: 80 % líneas/funciones/sentencias y 75 % ramas, según `vitest.config.ts`).
- `pnpm --filter @portfolio/portfolio build` — compilación de producción con CSP.

## Arquitectura FSD
- `src/app/` — `App.tsx` (skip link `#contenido`, `ErrorBoundary`, sin router: una sola página).
- `src/pages/home/` — `HomePage` (`<main id="contenido" tabIndex={-1}>` y ficha de la app seleccionada).
- `src/widgets/` — `SiteHeader`, `Hero`, `SkillsSection`, `ProjectsSection`, `ContactSection`, `TrackerSection`, `SiteFooter`.
- `src/features/` — `contact`, `message-tracker`, `app-showcase`, `smooth-anchor`. El tema claro/oscuro no vive aquí: usa `useTheme` y `ThemeToggleButton` de `@portfolio/ui`.
- `src/entities/` — `project` (datos y tarjetas), `skill` (datos e iconos), `contact-message` (API de contacto y tipos).
- `src/shared/` — `config/navigation` (enlaces y `HEADER_OFFSET`), `config/env` (`API_URL` / `STATUS_URL`), `config/endpoints` (valores por defecto de las Cloud Functions). `cn` se importa de `@portfolio/shared`.
- Anclas de la página única (`navigation.ts` y `id` de las secciones): `#hero`, `#skills`, `#projects`, `#experimental`, `#contact`, y `#contenido` en `<main>`.

## Convenciones y límites obligatorios
- Primera línea de `src/main.tsx`: `import "@portfolio/shared/zod";`.
- Estilos solo con tokens semánticos de `@portfolio/ui` (`bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`, …; ver `packages/ui/src/styles/tokens.css`). Prohibidas clases de paleta cruda (`bg-blue-500`).
- Tipografía única: Plus Jakarta Sans, que llega con `@portfolio/ui/styles`. No importar fuentes en `main.tsx`.
- Sin `PropTypes`, sin `any`, cero secretos en el repo.
- Las demos son enlaces `<a href="/projects/<slug>/">` normales, no rutas del router.
- Imágenes locales (`img-src 'self'`): nada de `raw.githubusercontent.com`.
- Animaciones solo con CSS o `Reveal`; siempre con `prefers-reduced-motion`.
- El envío del formulario usa solo `VITE_API_URL` y `VITE_STATUS_URL`; sin URLs de otros servicios.

## Preservado
- `apps/portfolio/src/cv/CV_LuisCuevaR_2026_01.pdf`.
- `apps/portfolio/src/diplomado/` y `apps/portfolio/public/cv-luis-cueva.pdf`.
- `functions/` (raíz del monorepo) no pertenece a esta app.
