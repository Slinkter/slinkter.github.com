# Portafolio Frontend — Luis Jhonata Cueva R. (`slinkter.github.io`)

Monorepo **pnpm** con la portada profesional y **4 aplicaciones web estáticas**. Todo el frontend usa **React 19, TypeScript 6 estricto, Tailwind CSS v4, Vite 8 y Feature-Sliced Design (FSD)**. La portada vive en [`apps/portfolio`](apps/portfolio) desde la [ADR-0010](docs/adr/0010-portada-en-apps-portfolio.md); ya no existe una portada en `src/` de la raíz.

Demo en producción: **[https://slinkter.github.io/](https://slinkter.github.io/)**

## Portada y aplicaciones

| Pieza             | Ruta pública                                                                     | Código                | Qué resuelve                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Portada**       | [`/`](https://slinkter.github.io/)                                               | `apps/portfolio/`     | Hero, habilidades, experiencia, apps Android, proyectos web, formulario de contacto y rastreador de mensajes.                            |
| **DevBites**      | [`/projects/devbites/`](https://slinkter.github.io/projects/devbites/)           | `apps/devbites/`      | Perfiles de GitHub (caché LRU + manejo de rate-limit) que exploran y recomiendan postres/recetas con checklist de ingredientes.          |
| **PokeVerse**     | [`/projects/pokeverse/`](https://slinkter.github.io/projects/pokeverse/)         | `apps/pokeverse/`     | Coleccionables de Pokémon (caché LRU O(1) real + fallback offline Gen 1) y personajes de Rick and Morty con mazo unificado.              |
| **NexShop**       | [`/projects/nexshop/`](https://slinkter.github.io/projects/nexshop/)             | `apps/nexshop/`       | E-commerce completo con catálogo, carrito, checkout validado (Zod + Luhn), panel Admin CRUD.                                             |
| **SocialGallery** | [`/projects/socialgallery/`](https://slinkter.github.io/projects/socialgallery/) | `apps/socialgallery/` | Directorio de personas con búsqueda O(1), carga paralela de publicaciones con degradación elegante, carrusel accesible y galería visual. |

> **Modo demo ([ADR-0009](docs/adr/0009-apps-demo-sin-red.md)):** las 4 apps no se conectan a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Las 4 apps cargan su documentación en `apps/<app>/README.md`, `apps/<app>/docs/specs` y `apps/<app>/docs/adr`.

## Diagramas

Color y etiqueta dicen lo mismo: azul = app, verde = paquete, naranja = backend, gris = externo.

### Mapa del monorepo

```mermaid
flowchart TB
  P["App: portada"]:::app
  D["Apps: 4 demos"]:::app
  U["Paquete: ui"]:::paquete
  W["Paquete: weather"]:::paquete
  S["Paquete: shared"]:::paquete
  F["Backend: functions"]:::backend
  P --> U
  P --> S
  D --> U
  D --> W
  D --> S
  U --> S
  W --> S
  P -- HTTPS --> F
  classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff
  classDef paquete fill:#15803d,stroke:#14532d,color:#fff
  classDef backend fill:#c2410c,stroke:#7c2d12,color:#fff
  classDef externo fill:#4b5563,stroke:#1f2937,color:#fff
```

### Capas FSD

Cada capa importa solo de las capas de abajo, a través del `index.ts` de cada slice. ESLint lo verifica.

```mermaid
flowchart TB
  A["App: app"]:::app --> PG["App: pages"]:::app --> WG["App: widgets"]:::app --> FT["App: features"]:::app --> EN["App: entities"]:::app --> SH["App: shared"]:::app
  SH --> PK["Paquetes: @portfolio/*"]:::paquete
  classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff
  classDef paquete fill:#15803d,stroke:#14532d,color:#fff
  classDef backend fill:#c2410c,stroke:#7c2d12,color:#fff
  classDef externo fill:#4b5563,stroke:#1f2937,color:#fff
```

### Formulario de contacto

```mermaid
flowchart TB
  V["Externo: visitante"]:::externo --> P["App: portada"]:::app
  P -- "1. POST mensaje" --> S["Backend: sendContactEmail"]:::backend
  S -- "2. aviso al propietario" --> R["Externo: Resend"]:::externo
  S -- "3. guarda el ticket" --> DB["Externo: Firestore"]:::externo
  S -- "4. devuelve MSJ-XXXXXX" --> P
  P -- "5. GET por código" --> C["Backend: checkMessageStatus"]:::backend
  C -- "6. lee el estado" --> DB
  classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff
  classDef paquete fill:#15803d,stroke:#14532d,color:#fff
  classDef backend fill:#c2410c,stroke:#7c2d12,color:#fff
  classDef externo fill:#4b5563,stroke:#1f2937,color:#fff
```

### Despliegue

El sitio se publica solo. El backend se despliega a mano.

```mermaid
flowchart TB
  M["Externo: push a main"]:::externo --> CI["Externo: GitHub Actions (lint, tipos, pruebas, build, e2e)"]:::externo
  CI --> GP["Externo: GitHub Pages"]:::externo
  GP --> P["App: portada y 4 demos"]:::app
  H["Externo: despliegue manual"]:::externo --> F["Backend: Cloud Functions"]:::backend
  classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff
  classDef paquete fill:#15803d,stroke:#14532d,color:#fff
  classDef backend fill:#c2410c,stroke:#7c2d12,color:#fff
  classDef externo fill:#4b5563,stroke:#1f2937,color:#fff
```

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

- El código está en `functions/` (proyecto Firebase `slinkterdev`, región `us-central1`).
- Las dos funciones están **desplegadas**. Ver [`docs/contacto-despliegue.md`](docs/contacto-despliegue.md).
- El despliegue de `functions/` es manual. Ningún workflow de GitHub lo hace.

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

La portada ya trae las URLs de las funciones. Para usar otras, copia `apps/portfolio/.env.example` a `apps/portfolio/.env.local` y completa `VITE_API_URL` y `VITE_STATUS_URL`. Ese archivo no se commitea.

## Documentación

- [`docs/README.md`](docs/README.md): índice de la documentación raíz (PRD, historias, design system y auditoría histórica).
- [`docs/specs/`](docs/specs): comportamiento esperado de la portada y del contacto.
- [`docs/adr/`](docs/adr): decisiones de arquitectura. Las más recientes: [ADR-0010](docs/adr/0010-portada-en-apps-portfolio.md) (portada en `apps/portfolio`), [ADR-0011](docs/adr/0011-design-system-unico.md) (design system único), [ADR-0012](docs/adr/0012-movimiento-css-e-iconos-lucide.md) (movimiento CSS e iconos) y [ADR-0013](docs/adr/0013-csp-configurable.md) (CSP configurable), [ADR-0014](docs/adr/0014-functions-usa-npm.md) (npm en `functions/`), [ADR-0015](docs/adr/0015-codigo-de-ticket-corto.md) (tickets cortos), [ADR-0016](docs/adr/0016-demos-compiladas-en-desarrollo.md) (demos en desarrollo) y [ADR-0017](docs/adr/0017-purga-y-slices-por-carpeta.md) (purga y slices).
- [`docs/plan/PENDIENTES.md`](docs/plan/PENDIENTES.md): lista de pendientes.
- [`docs/contacto-despliegue.md`](docs/contacto-despliegue.md): despliegue de las Cloud Functions de contacto.
