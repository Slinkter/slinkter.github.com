# CLAUDE.md — `@portfolio/pokeverse`

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Guía de contexto y reglas de ingeniería para trabajar dentro de `apps/pokeverse`.

## Propósito de la aplicación
**PokeVerse** unifica una Pokédex conectada a PokéAPI v2 y un explorador del multiverso de Rick and Morty en una SPA desplegada bajo `base: "/projects/pokeverse/"`, con:
- Caché LRU real O(1) (`createLruCache` de `@portfolio/shared`) y respaldo offline Gen 1 solo en error (`ADR-0001`).
- Colección unificada persistente en Zustand v5 (`pokeverse-deck-v1`) con claves compuestas `${universe}:${id}` sin colisiones (`ADR-0002`).
- Integración con `@portfolio/weather` (Open-Meteo) para potenciar y filtrar tipos Pokémon según el clima actual.

## Arquitectura FSD obligatoria (verificada por `eslint.config.js`)
```text
src/
  main.tsx                     # 1ra línea: @portfolio/shared/zod, @portfolio/ui/styles, restoreSpaPath()
  app/App.tsx                  # QueryClientProvider, ErrorBoundary, BrowserRouter (BASE_URL)
  pages/                       # HomePage, PokemonDetailPage, MultiversePage, CharacterDetailPage, CollectionPage, NotFoundPage
  widgets/                     # PokeVerseLayout, PokemonCatalogWidget, CharacterCatalogWidget
  features/
    weather-boost/             # getWeatherBoostedTypes, WeatherBoostBanner, WeatherBoostBadge
    collectibles-deck/         # store Zustand v5 (readStorage/writeStorage), FavoriteToggleButton
  entities/
    pokemon/                   # schemas Zod v4, seed Gen 1 (12 Pokémon), pokemonRepository LRU, PokemonCard
    character/                 # schemas Zod v4, characterRepository (404 -> vacío), CharacterCard
  shared/                      # config/api.ts, lib/queryClient.ts, hooks utilitarios
  test/                        # setup.ts, handlers.ts (MSW), pruebas de integración
```

## Convenciones estrictas
- **FSD**: `shared` -> `entities` -> `features` -> `widgets` -> `pages` -> `app`. Nunca importar capas superiores ni rutas internas de otros slices (siempre a través del `index.ts` público).
- **TypeScript 6 estricto**: cero `any`, `noUncheckedIndexedAccess` activo.
- **Zod v4 (`jitless`)**: `@portfolio/shared/zod` debe mantenerse como primera importación de `src/main.tsx` y `src/test/setup.ts` para cumplir CSP sin `unsafe-eval`.
- **UI y accesibilidad**: usar exclusivamente componentes de `@portfolio/ui` y tokens semánticos de Tailwind CSS v4 (`bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`; ver `packages/ui/src/styles/tokens.css`). Cero clases de paleta como `bg-blue-500` y cero archivos CSS propios. Respetar WCAG 2.2 AA y `prefers-reduced-motion`.
- **Tipografía**: Plus Jakarta Sans, que llega con `@portfolio/ui/styles`; no se importan fuentes en `main.tsx`.
- **Cambios de ruta**: `PokeVerseLayout` llama a `usePageFocus(pathname, "PokeVerse")` de `@portfolio/ui` (título y foco por ruta).
- **Idioma**: textos de interfaz, comentarios y documentación en español; componentes/tipos en `PascalCase`, funciones/hooks en `camelCase`.

## Comandos de verificación
Desde la raíz del monorepo:
```bash
pnpm --filter @portfolio/pokeverse lint
pnpm --filter @portfolio/pokeverse typecheck
pnpm --filter @portfolio/pokeverse test:coverage
pnpm --filter @portfolio/pokeverse build
```
