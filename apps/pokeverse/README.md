# PokeVerse (`@portfolio/pokeverse`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Aplicación web de coleccionables que combina el catálogo **Pokémon (PokéAPI v2)** y el explorador de personajes **Rick and Morty**, integrada con clima en tiempo real (**Open-Meteo** vía `@portfolio/weather`) y una colección unificada persistente.

## Características principales

- **Pokédex con caché LRU real O(1)**: implementada sobre `createLruCache` (`@portfolio/shared`) con promoción en lectura y expiración TTL (15 min). Ante fallos de red/API se activa de forma transparente una semilla ligera de 12 Pokémon icónicos de Gen 1 con estadísticas base sin contaminar la caché ni sobrescribir datos reales (`docs/adr/0001-lru-cache-and-seed-fallback.md`).
- **Potenciadores de tipo por clima (`weather-boost`)**: calcula de forma pura y determinista los tipos Pokémon favorecidos según la condición meteorológica actual (`clear`, `rain`, `storm`, `cloudy`, `fog`, `wind`, `snow`) y ofrece filtrado rápido en un clic desde `<WeatherBoostBanner />`.
- **Explorador del Multiverso (`/multiverse`)**: listado paginado, búsqueda por nombre y filtro por estado vital (`Alive`, `Dead`, `unknown`) sobre Rick and Morty API. Traduce HTTP `404` en búsquedas sin coincidencias a un estado vacío limpio y resuelve episodios en lote en `/character/:id`.
- **Colección unificada (`/collection`)**: store Zustand v5 persistida con `readStorage`/`writeStorage` (`pokeverse-deck-v1`) y claves compuestas `${universe}:${id}` para evitar colisiones entre Pokémon y personajes (`docs/adr/0002-unified-collectible-favorites.md`).
- **Accesibilidad WCAG 2.2 AA y diseño semántico**: construida sobre `@portfolio/ui` y tokens semánticos de Tailwind CSS v4 (modo claro/oscuro, tipografía Plus Jakarta Sans), soporte de teclado, etiquetas ARIA y barras de estadísticas `scaleX` respetando `prefers-reduced-motion`.

## Rutas SPA (`base: "/projects/pokeverse/"`)

| Ruta | Vista |
| :--- | :--- |
| `/` | Pokédex + banner de tipos potenciados por el clima |
| `/pokemon/:id` | Ficha detallada de Pokémon con barras de estadísticas (`scaleX`) |
| `/multiverse` | Explorador de personajes de Rick and Morty |
| `/character/:id` | Ficha detallada de personaje con origen, ubicación y episodios |
| `/collection` | Mazo unificado de coleccionables filtrable por universo |

## Scripts disponibles

Ejecutar desde la raíz del monorepo:

```bash
pnpm --filter @portfolio/pokeverse dev
pnpm --filter @portfolio/pokeverse lint
pnpm --filter @portfolio/pokeverse typecheck
pnpm --filter @portfolio/pokeverse test
pnpm --filter @portfolio/pokeverse test:coverage
pnpm --filter @portfolio/pokeverse build
```

## Documentación técnica

- [Plan de trabajo](./docs/plan/PLAN.md)
- [Spec 01 — Catálogo Pokémon](./docs/specs/01-pokemon-catalog.md)
- [Spec 02 — Personajes del Multiverso](./docs/specs/02-multiverse-characters.md)
- [Spec 03 — Colección unificada](./docs/specs/03-collectibles-deck.md)
- [Spec 04 — Weather Boost](./docs/specs/04-weather-boost.md)
- [ADR-0001 — Caché LRU y fallback a seed](./docs/adr/0001-lru-cache-and-seed-fallback.md)
- [ADR-0002 — Colección unificada de favoritos](./docs/adr/0002-unified-collectible-favorites.md)
