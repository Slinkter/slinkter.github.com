# Plan de Trabajo por Fases — `apps/pokeverse`

> **Documento histórico:** el plan está terminado y no se actualiza. Los nombres de archivos, claves y servicios pueden no coincidir con el código actual; para eso consulta el `README.md` y el `CLAUDE.md` de la app. Desde el ADR-0009 las demos no usan la red.

Referencia: [Spec 01](../specs/01-pokemon-catalog.md), [Spec 02](../specs/02-multiverse-characters.md), [Spec 03](../specs/03-collectibles-deck.md), [Spec 04](../specs/04-weather-boost.md), [ADR-0001](../adr/0001-lru-cache-and-seed-fallback.md), [ADR-0002](../adr/0002-unified-collectible-favorites.md).

## Fase A — Fundación, routing SPA y entidades de dominio
- [x] Inicializar `apps/pokeverse` (`package.json`, `tsconfig.json`, `vite.config.ts` con `base: "/projects/pokeverse/"`, `index.html`) conectado a `@portfolio/shared`, `@portfolio/ui` y `@portfolio/weather`.
- [x] Configurar `app/providers` (TanStack Query v5, `ThemeProvider`, `ErrorBoundary`) y `app/router` con `BrowserRouter` (`basename={import.meta.env.BASE_URL}`), `restoreSpaPath()` y rutas `/`, `/pokemon/:idOrName`, `/characters/:id`, `/collection`.
- [x] Implementar `entities/pokemon`: esquemas Zod v4 (`jitless`), adaptadores DTO -> modelo, tipos `PokemonSummary` / `PokemonDetail`, constantes de tipos semánticos y semilla tipada Gen 1 (`POKEMON_SEED`).
- [x] Implementar `entities/character`: esquemas Zod v4 (`jitless`), adaptadores DTO -> modelo, tipos `CharacterSummary` / `CharacterDetail` / `EpisodeSummary`.
- [x] Implementar `entities/collectible`: unión discriminada `CollectibleItem`, claves compuestas `toCollectibleKey` y esquema Zod v4 de persistencia.

## Fase B — Repositorios, caché LRU real y estado de colección
- [x] Implementar `pokemonRepository` con caché LRU real O(1) con promoción en lectura (`LruCache` + persistencia `localStorage` throttled validada con Zod) y fallback a `POKEMON_SEED` exclusivamente en error (ADR-0001).
- [x] Implementar `characterRepository` con manejo de `404` de búsqueda como lista vacía y resolución en lote de episodios para la vista detalle.
- [x] Implementar `CollectiblesRepository` (`localStorageCollectiblesRepository` + repositorio en memoria) y `createCollectiblesStore` en Zustand v5 (ADR-0002).
- [x] Escribir pruebas unitarias + MSW para `entities/*`, caché LRU (promoción en lectura y evicción real), fallback offline solo en error, y `useCollectiblesStore`.

## Fase C — Features y lógica de negocio
- [x] Construir `features/pokemon-catalog`: hooks TanStack Query, barra de búsqueda con debounce, selector de tipos, paginación accesible, `PokemonCard` y `PokemonDetailView` con barras de estadísticas animadas (`scaleX` + `useReducedMotion`).
- [x] Construir `features/multiverse-characters`: hooks TanStack Query, búsqueda por nombre, filtro por estado (`Alive`/`Dead`/`unknown`), paginación, `CharacterCard` y `CharacterDetailView` (origen, ubicación, episodios).
- [x] Construir `features/weather-boost`: función pura `getBoostedPokemonTypes`, integración con `useWeather()` / `<WeatherWidget />` de `@portfolio/weather`, `<WeatherBoostBanner />` con filtro rápido de un clic y `<WeatherBoostBadge />`.
- [x] Construir `features/collectibles-deck`: `<FavoriteToggleButton />` accesible (`aria-pressed`, `aria-label`), filtros por universo y acciones de gestión de colección.
- [x] Escribir pruebas unitarias y de integración (Testing Library + MSW) hasta alcanzar `>= 80%` de cobertura en `entities/` y `features/`.

## Fase D — Páginas, layout, tokens semánticos y accesibilidad (WCAG 2.2 AA)
- [x] Integrar `AppShell` (`@portfolio/ui`) con navegación entre Explorador del Multiverso y Mi Colección (`/collection`) mostrando contador de favoritos en tiempo real y selector de tema claro/oscuro.
- [x] Construir las páginas `ExplorePage` (tabs/secciones Pokémon y Rick & Morty + `WeatherBoostBanner`), `PokemonDetailPage`, `CharacterDetailPage` y `CollectionPage`.
- [x] Garantizar diseño 100% basado en tokens de `@portfolio/ui` de Tailwind CSS v4, `StateBoundary`/`Skeleton`/`EmptyState`/`ErrorState`, imágenes con `loading="lazy"` y cumplimiento WCAG 2.2 AA (navegación por teclado, foco visible, contraste, `prefers-reduced-motion`, ARIA).

## Fase E — Verificación integral, E2E y retiro de `apps/pokedex`
- [x] Ejecutar y verificar en verde `pnpm --filter @portfolio/pokeverse lint` (`--max-warnings 0`), `typecheck`, `test` (con cobertura `>= 80%` en `entities/` y `features/`) y `build`.
- [x] Implementar y ejecutar suite Playwright E2E cubriendo: paginación y búsqueda Pokémon, filtro rápido por clima (`weather-boost`), filtrado y detalle de personajes Rick & Morty, guardado/persistencia en `/collection` y recarga directa de rutas profundas (`/projects/pokeverse/collection`, `/projects/pokeverse/pokemon/25`).
- [x] Verificar el build unificado con `scripts/build-all.mjs` y retirar `apps/pokedex` una vez confirmada la paridad funcional y las correcciones en `apps/pokeverse`.
