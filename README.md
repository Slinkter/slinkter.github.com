# Portafolio Frontend — Luis Jhonata Cueva R. (`slinkter.github.io`)

Monorepo **pnpm** con la portada profesional y **4 aplicaciones web estáticas**. Todo el frontend usa **React 19, TypeScript 6 estricto, Tailwind CSS v4, Vite 8 y Feature-Sliced Design (FSD)**. La portada vive en [`apps/portfolio`](apps/portfolio) desde la [ADR-0010](docs/adr/0010-portada-en-apps-portfolio.md); ya no existe una portada en `src/` de la raíz.

Demo en producción: **[https://slinkter.github.io/](https://slinkter.github.io/)**

## Portada y aplicaciones

| Pieza | Ruta pública | Código | Qué resuelve |
|---|---|---|---|
| **Portada** | [`/`](https://slinkter.github.io/) | `apps/portfolio/` | Hero, habilidades, experiencia, apps Android, proyectos web, formulario de contacto y rastreador de mensajes. |
| **DevBites** | [`/projects/devbites/`](https://slinkter.github.io/projects/devbites/) | `apps/devbites/` | Perfiles de GitHub (caché LRU + manejo de rate-limit) que exploran y recomiendan postres/recetas con checklist de ingredientes. |
| **PokeVerse** | [`/projects/pokeverse/`](https://slinkter.github.io/projects/pokeverse/) | `apps/pokeverse/` | Coleccionables de Pokémon (caché LRU O(1) real + fallback offline Gen 1) y personajes de Rick and Morty con mazo unificado. |
| **NexShop** | [`/projects/nexshop/`](https://slinkter.github.io/projects/nexshop/) | `apps/nexshop/` | E-commerce completo con catálogo, carrito, checkout validado (Zod + Luhn), panel Admin CRUD y `firestore.rules`. |
| **SocialGallery** | [`/projects/socialgallery/`](https://slinkter.github.io/projects/socialgallery/) | `apps/socialgallery/` | Directorio de personas con búsqueda O(1), carga paralela de publicaciones con degradación elegante, carrusel accesible y galería visual. |

> **Modo demo ([ADR-0009](docs/adr/0009-apps-demo-sin-red.md)):** las 4 apps no se conectan a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Las 4 apps cargan su documentación en `apps/<app>/README.md`, `apps/<app>/docs/specs` y `apps/<app>/docs/adr`.

## Stack y decisiones arquitectónicas
- **Portada (`apps/portfolio`, `@portfolio/portfolio`):** React 19, TypeScript 6 estricto, Tailwind CSS v4 (`@tailwindcss/vite`), Vite 8 con `base: "/"`, sin `motion` ni `react-icons` ([ADR-0012](docs/adr/0012-movimiento-css-e-iconos-lucide.md)). Las tarjetas de proyectos usan las capturas locales de `apps/portfolio/src/assets/`.
- **Design system único** ([ADR-0011](docs/adr/0011-design-system-unico.md)): tokens semánticos claro ("Arctic Light") y oscuro ("Deep Void") definidos en `packages/ui/src/styles/tokens.css`, tipografía Plus Jakarta Sans auto-alojada (`@fontsource-variable`) y componentes compartidos de `@portfolio/ui`.
- **Stack de las 4 apps y paquetes compartidos (`apps/*`, `packages/*`):** Vite 8, React 19, TypeScript 6 (`~6.0.3`, ver [ADR-0001](docs/adr/0001-typescript-6-compatibility.md)), Tailwind CSS v4, TanStack Query v5, Zustand v5, React Router v7, Zod v4 (`jitless`) y Lucide React.
- **Paquetes compartidos:**
  - `@portfolio/shared`: cliente HTTP tipado con timeout/`AbortSignal`/detección rate-limit, caché LRU O(1), restauración SPA y plugin CSP. El plugin acepta orígenes configurables (`connectSrc`, `fontSrc`, `imgSrc`) según [ADR-0013](docs/adr/0013-csp-configurable.md).
  - `@portfolio/ui`: tokens semánticos claro/oscuro verificados por test de contraste WCAG 2.2 AA (`>= 4.5:1`) y primitivos accesibles.
  - `@portfolio/weather`: widget Open-Meteo sin API key, geolocalización solo tras acción del usuario y fallback a Lima, Perú (`-12.0464, -77.0428`, `America/Lima`).
- **Backend de contacto (`functions/`):** Firebase Cloud Functions (`sendContactEmail` y `checkMessageStatus`) fuera del workspace pnpm. Incluye CORS limitado a los orígenes permitidos, validación de campos, escape HTML en los correos y confirmación al remitente desactivada por flag. Detalles y procedimiento en [`docs/contacto-despliegue.md`](docs/contacto-despliegue.md).
- **Calidad automatizada:** ESLint 10 con reglas FSD en apps/paquetes y portada (`--max-warnings 0`), Vitest + Testing Library + MSW (`>= 80%` cobertura en `entities` y `features`), pruebas `node --test` del backend, Playwright E2E y despliegue único vía GitHub Actions (`actions/deploy-pages`).

## Contacto y backend: estado actual
- El **código** del backend está en `functions/` (proyecto Firebase `slinkterdev`, región `us-central1`).
- El **despliegue sigue pendiente**: la cuenta de servicio de Compute necesita los roles *Service Usage Consumer* y *Cloud Build Service Account* antes de poder desplegar. Hasta entonces, el formulario de contacto y el rastreador no tienen backend al que llamar.
- El despliegue de `functions/` es manual; ningún workflow de GitHub lo hace.

## Comandos locales
```bash
pnpm install
pnpm dev                                   # portada en http://localhost:5173
pnpm lint
pnpm typecheck
pnpm test
pnpm build                                 # portada en dist/ + 4 apps en dist/projects/<app>/
pnpm test:e2e
pnpm check                                 # lint + typecheck + test + build
node --test functions/test/*.test.js       # pruebas unitarias del backend (sin red)
```

Para que el formulario de contacto funcione en local, copia `apps/portfolio/.env.example` a `apps/portfolio/.env.local` y completa `VITE_API_URL` y `VITE_STATUS_URL` (ver [`docs/contacto-despliegue.md`](docs/contacto-despliegue.md)). El archivo `.env.local` no se commitea.

## Documentación
- [`docs/README.md`](docs/README.md): índice de la documentación raíz (PRD, historias, auditoría, design system).
- [`docs/specs/`](docs/specs): comportamiento esperado de la portada y del contacto.
- [`docs/adr/`](docs/adr): decisiones de arquitectura. Las más recientes: [ADR-0010](docs/adr/0010-portada-en-apps-portfolio.md) (portada en `apps/portfolio`), [ADR-0011](docs/adr/0011-design-system-unico.md) (design system único), [ADR-0012](docs/adr/0012-movimiento-css-e-iconos-lucide.md) (movimiento CSS e iconos) y [ADR-0013](docs/adr/0013-csp-configurable.md) (CSP configurable), [ADR-0014](docs/adr/0014-functions-usa-npm.md) (npm en `functions/`), [ADR-0015](docs/adr/0015-codigo-de-ticket-corto.md) (tickets cortos) y [ADR-0016](docs/adr/0016-demos-compiladas-en-desarrollo.md) (demos en desarrollo).
- [`docs/plan/PENDIENTES.md`](docs/plan/PENDIENTES.md): lista de pendientes.
- [`docs/contacto-despliegue.md`](docs/contacto-despliegue.md): despliegue de las Cloud Functions de contacto.
