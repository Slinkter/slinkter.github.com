# Spec 01 — `pokemon-catalog`: Catálogo Pokémon con caché LRU real y fallback offline

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito
Catálogo Pokémon de `apps/pokeverse` (`base: /projects/pokeverse/`) con FSD, TypeScript estricto y Zod v4 (`jitless`). Los datos demo salen de `POKEMON_SEED` (12 Pokémon).

## 2. Alcance en FSD
- `entities/pokemon`:
  - Esquemas Zod v4 para respuesta de lista y detalle de PokéAPI v2 (`https://pokeapi.co/api/v2/pokemon`, `https://pokeapi.co/api/v2/type/{type}`).
  - Modelos de dominio `PokemonSummary`, `PokemonDetail`, `PokemonStat`, `PokemonTypeName`.
  - Semilla estática tipada de Gen 1 (`POKEMON_SEED`) y búsqueda por ID o nombre (`findSeedPokemon`).
- `entities/pokemon` (datos) y `widgets/pokemon-catalog` + `pages/pokemon-detail` (interfaz):
  - `pokemonRepository` sobre `createHttpClient` (`@portfolio/shared`) + caché LRU real O(1) (ver [ADR-0001](../adr/0001-lru-cache-and-seed-fallback.md)).
  - Hooks de TanStack Query v5 (`usePokemonList`, `usePokemonDetail`).
  - Controles de búsqueda por nombre/ID, filtro por tipo (incluyendo tipos potenciados por `weather-boost`), paginación, `PokemonCard` y detalle con barras de estadísticas animadas (`scaleX`).

## 3. Reglas de negocio y contrato técnico
1. **Caché LRU real O(1)**: toda lectura exitosa en caché promueve la entrada a la posición más reciente; al alcanzar el límite (`50` entradas, TTL `15 min`), se expulsa la entrada menos recientemente usada.
2. **Seed Gen 1 solo en error**: los datos completos (incluyendo `stats`) se obtienen siempre desde PokéAPI o desde la caché LRU válida. La semilla Gen 1 se usa únicamente como fallback ante fallos de red/API y no sobrescribe la caché LRU.
3. **Animación de estadísticas**: cada barra (`hp`, `attack`, `defense`, `special-attack`, `special-defense`, `speed`) se escala horizontalmente (`transform: scaleX(...)` con `origin-left` sobre base `255`), desactivando la animación cuando `prefers-reduced-motion: reduce` está activo.
4. **Tokens semánticos**: las insignias de tipo y barras de estado utilizan tokens de `@portfolio/ui` y clases Tailwind v4 semánticas (sin paleta hardcoded ni Material Tailwind).

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial paginada del catálogo
- **Given** el usuario accede al explorador Pokémon de PokeVerse con conectividad normal.
- **When** se solicita la página actual (por defecto `limit=20`, `offset=0`).
- **Then** se muestran `Skeleton` accesibles durante la carga mediante `StateBoundary`, seguidos de las tarjetas de Pokémon con ID formateado (`#001`), nombre, sprite optimizado (`loading="lazy"`), tipos y botón de favorito (`collectibles-deck`).

### Escenario 2: Búsqueda por nombre o número de Pokédex
- **Given** el usuario está en el catálogo Pokémon.
- **When** escribe `"pikachu"` o `"25"` en el campo de búsqueda (con normalización `trim().toLowerCase()` y debounce).
- **Then** se consulta el repositorio y se muestra el Pokémon coincidente; si no existe coincidencia, se renderiza `EmptyState` con un botón claro para limpiar la búsqueda.

### Escenario 3: Filtrado por tipo Pokémon
- **Given** el usuario visualiza el selector de tipos o los chips de `weather-boost`.
- **When** selecciona un tipo (por ejemplo `"electric"`).
- **Then** la paginación se reinicia a la página 1, el catálogo muestra solo Pokémon de ese tipo y se indica visualmente y por ARIA el filtro activo.

### Escenario 4: Vista detalle con estadísticas animadas (`scaleX`)
- **Given** el usuario selecciona un Pokémon desde el catálogo o navega directamente a `/projects/pokeverse/pokemon/:idOrName`.
- **When** se resuelve el detalle desde PokéAPI o caché LRU.
- **Then** se muestran imagen oficial, tipos, altura/peso (si aplica) y las 6 estadísticas base con barras animadas vía `scaleX` (o render estático inmediato si `prefers-reduced-motion` está activo), además del botón para añadir/quitar de favoritos.

### Escenario 5: Promoción en lectura en la caché LRU O(1)
- **Given** la caché LRU está al límite de capacidad (`N`) y contiene `A` (más antiguo) y `B`.
- **When** el usuario consulta `A` (hit en caché) y posteriormente solicita un Pokémon nuevo `C` (miss en caché).
- **Then** `A` permanece en caché tras ser promovido en lectura, se expulsa el verdadero elemento menos recientemente usado y la segunda lectura de `A` no ejecuta peticiones HTTP.

### Escenario 6: Fallback offline a semilla Gen 1 solo en error
- **Given** PokéAPI devuelve un error de red o timeout al solicitar un Pokémon de Gen 1 (incluido en la semilla).
- **When** el repositorio captura el fallo de red y encuentra el registro en `POKEMON_SEED`.
- **Then** devuelve los datos de respaldo de la semilla junto con un aviso no bloqueante de modo offline, sin contaminar la caché LRU con registros sin estadísticas; si el ID no existe en la semilla, muestra `ErrorState` con acción de reintento.

### Escenario 7: Validación de contrato con Zod v4
- **Given** PokéAPI responde con un payload corrupto o incompatible con el esquema Zod.
- **When** el adaptador valida la respuesta.
- **Then** lanza un `AppError` tipado y la interfaz presenta `ErrorState` recuperable sin provocar errores no controlados.
