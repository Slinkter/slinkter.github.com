# Portafolio Frontend — Luis Jhonata Cueva R. (`slinkter.github.io`)

Monorepo **pnpm** que reúne la portada profesional original (**React 18, Tailwind CSS v3 y Vite 5**) y **4 aplicaciones web estáticas** construidas con **Vite 8, React 19, TypeScript 6 estricto, Tailwind CSS v4 y Feature-Sliced Design (FSD)**.

Demo en producción: **[https://slinkter.github.io/](https://slinkter.github.io/)**

## Aplicaciones desplegadas

> **Modo demo ([ADR-0009](docs/adr/0009-apps-demo-sin-red.md)):** las 4 apps no se conectan a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.


| App | Ruta pública | Qué resuelve | Uso del clima (`@portfolio/weather`) | Documentación |
|---|---|---|---|---|
| **DevBites** | [`/projects/devbites/`](https://slinkter.github.io/projects/devbites/) | Perfiles de GitHub (caché LRU + manejo de rate-limit) que exploran y recomiendan postres/recetas con checklist de ingredientes. | Sugiere postres fríos (`>= 23 °C`) o reconfortantes (`< 23 °C` / lluvia). | [README](apps/devbites/README.md) · [Specs](apps/devbites/docs/specs) · [ADRs](apps/devbites/docs/adr) |
| **PokeVerse** | [`/projects/pokeverse/`](https://slinkter.github.io/projects/pokeverse/) | Coleccionables de Pokémon (caché LRU O(1) real + fallback offline Gen 1) y personajes de Rick and Morty con mazo unificado. | Destaca y filtra tipos de Pokémon favorecidos por el clima actual. | [README](apps/pokeverse/README.md) · [Specs](apps/pokeverse/docs/specs) · [ADRs](apps/pokeverse/docs/adr) |
| **NexShop** | [`/projects/nexshop/`](https://slinkter.github.io/projects/nexshop/) | E-commerce completo con catálogo, carrito, checkout validado (Zod + Luhn), panel Admin CRUD y `firestore.rules`. | Sugiere productos según el clima y muestra aviso dinámico de envío. | [README](apps/nexshop/README.md) · [Specs](apps/nexshop/docs/specs) · [ADRs](apps/nexshop/docs/adr) |
| **SocialGallery** | [`/projects/socialgallery/`](https://slinkter.github.io/projects/socialgallery/) | Directorio de personas con búsqueda O(1), carga paralela de publicaciones con degradación elegante, carrusel accesible y galería visual. | Muestra clima del visitante + hora local y clima junto a cada persona. | [README](apps/socialgallery/README.md) · [Specs](apps/socialgallery/docs/specs) · [ADRs](apps/socialgallery/docs/adr) |

## Stack y decisiones arquitectónicas destacadas
- **Portada raíz aislada (`/`):** React 18, JavaScript, Tailwind CSS v3 (`postcss.config.js` + `tailwind.config.cjs`), Vite 5 y ESLint 9, preservando el diseño original, el formulario de contacto + rastreador (`functions/`) y presentando las 4 apps con capturas reales locales en `src/assets/`.
- **Stack de las 4 apps y paquetes compartidos (`apps/*`, `packages/*`):** Vite 8, React 19, TypeScript 6 (`~6.0.3`, ver [ADR-0001](docs/adr/0001-typescript-6-compatibility.md)), Tailwind CSS v4 (con `postcss: []` aislado de la raíz), TanStack Query v5, Zustand v5, React Router v7, Zod v4 (`jitless`), Lucide React y Fontsource (`Inter` + `Space Grotesk`).
- **Paquetes compartidos:**
  - `@portfolio/shared`: cliente HTTP tipado con timeout/`AbortSignal`/detección rate-limit, caché LRU O(1), restauración SPA y plugin CSP.
  - `@portfolio/ui`: tokens semánticos claro/oscuro verificados por test de contraste WCAG 2.2 AA (`>= 4.5:1`) y primitivos accesibles.
  - `@portfolio/weather`: widget Open-Meteo sin API key, geolocalización solo tras acción del usuario y fallback a Lima, Perú (`-12.0464, -77.0428`, `America/Lima`).
- **Calidad automatizada:** ESLint 10 con reglas FSD en apps/paquetes + ESLint 9 en portada (`--max-warnings 0`), Vitest + Testing Library + MSW (`>= 80%` cobertura en `entities` y `features`), Playwright E2E y despliegue único vía GitHub Actions (`actions/deploy-pages`).

## Comandos locales
```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```
