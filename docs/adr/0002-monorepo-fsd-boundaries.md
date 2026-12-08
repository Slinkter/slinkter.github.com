# ADR-0002: Monorepo pnpm con Feature-Sliced Design (FSD) reforzado por ESLint

## Contexto
El portafolio consolida 12 repositorios históricos en 4 aplicaciones independientes (`devbites`, `pokeverse`, `nexshop`, `socialgallery`) más una portada raíz y código compartido de UI, clima y utilidades HTTP. Necesitamos evitar duplicación de infraestructura sin acoplar las apps entre sí.

## Decisión
Organizar `slinkter.github.com` como un monorepo pnpm con workspaces:
- `packages/shared` (`@portfolio/shared`): cliente HTTP (`createHttpClient` con timeout y `AbortSignal`), errores tipados (`AppError`), configuración Zod (`jitless`), utilidad `cn`, helper de restauración de rutas SPA y caché LRU genérica.
- `packages/ui` (`@portfolio/ui`): sistema de diseño Tailwind CSS v4 basado en tokens semánticos `--ds-*` claro/oscuro, tipografía Fontsource y primitivos accesibles WCAG 2.2 AA (`Button`, `Card`, `Input`, `Badge`, `StateBoundary`, `EmptyState`, `ErrorState`, `Skeleton`, `ThemeToggleButton`, `ErrorBoundary`, `AppShell`).
- `packages/weather` (`@portfolio/weather`): adaptador Open-Meteo + hook `useWeather` + widget `<WeatherWidget />` compartido.
- `apps/{devbites,pokeverse,nexshop,socialgallery}`: cada app sigue FSD estricto (`app -> pages -> widgets -> features -> entities -> shared`).

Reglas aplicadas por ESLint 10 (`no-restricted-imports`, `--max-warnings 0`):
1. Las capas FSD solo importan hacia abajo y únicamente a través del archivo público `index.ts` de cada slice.
2. Las apps pueden importar de `@portfolio/*`, pero **nunca** una app puede importar de otra app.

## Consecuencias
- **Positivas:** arquitectura consistente y verificable automáticamente en CI; mantenimiento centralizado de accesibilidad, diseño y clima.
- **Negativas:** disciplina estricta en barrels `index.ts` y creación explícita de contratos entre capas.
