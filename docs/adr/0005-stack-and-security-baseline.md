# ADR-0005: Stack único por necesidad y línea base de seguridad

## Contexto
Los 12 repositorios históricos acumulaban stacks heterogéneos (Vite 5/7/8, React 18/19, Tailwind v3/v4, Material Tailwind, Redux, SWR, Context, Axios, Fetch, ESLint 8/10).

## Decisión
Estandarizar una sola solución por necesidad en todo el monorepo:
- **Build & UI:** Vite 8 + React 19 + TypeScript 6 estricto + Tailwind CSS v4 (eliminando Material Tailwind y CSS ad-hoc).
- **Datos remotos:** TanStack Query v5 con repositorios y adaptadores + validación Zod v4 (`jitless` para CSP estricta). En GitHub API sin token: `staleTime` largo (15 min), caché local y aviso explícito ante rate-limit (`403`/`429`).
- **Estado global cliente:** Zustand v5 únicamente donde exista estado compartido entre vistas (favoritos, carrito, preferencias persistidas).
- **Routing / Iconos / Fuentes:** React Router v7, Lucide React, Fontsource (`@fontsource-variable/inter` + `@fontsource-variable/space-grotesk`).
- **Pruebas:** Vitest 5 + Testing Library + MSW (cobertura >= 80% en `entities/` y `features/`) + Playwright E2E para el flujo principal de cada app.
- **Seguridad:** cero secretos en el repositorio; Firebase estrictamente opcional por variables `VITE_FIREBASE_*` con `firestore.rules` versionadas y sin autoselección de rol `admin` en cliente; CSP inyectada en build de producción.

## Consecuencias
- **Positivas:** curva de mantenimiento mínima, bundle optimizado, seguridad auditable y coherencia visual y técnica entre portada y 4 apps.
- **Negativas:** requiere portar a TypeScript y TanStack Query las piezas rescatadas de proyectos en JS/Redux.
