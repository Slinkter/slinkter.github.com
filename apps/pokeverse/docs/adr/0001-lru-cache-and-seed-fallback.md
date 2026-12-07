# ADR-0001: Caché LRU real O(1) con promoción en lectura y fallback a seed Gen 1 solo en error

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptada (Fase 2 — Diseño de `apps/pokeverse`).

## Contexto
En la auditoría del código heredado de `apps/pokedex/src/features/pokemon/api/pokemonApi.js` se identificaron dos defectos críticos de comportamiento:

1. **Caché FIFO disfrazada de LRU**:
   - `getCache(key)` leía `memoryCache.get(key)` sobre un `Map` sin eliminar ni reinsertar la clave.
   - Al superar `MAX_CACHE_SIZE` (`50`), `setCache` expulsaba `memoryCache.keys().next().value`, lo que eliminaba la entrada **más antigua en inserción** (política FIFO) en lugar de la **menos recientemente usada** (LRU), reduciendo el acierto de caché para Pokémon consultados con frecuencia.
   - Adicionalmente, al hidratar desde `localStorage`, no se validaba el esquema con Zod ni se acotaba estrictamente el límite de entradas.

2. **Semilla Gen 1 prioritaria sobre la red con pérdida de `stats`**:
   - En `getPokemons`, el código buscaba primero en `SEED_ID_LOOKUP.get(extractedId)` **antes** de consultar PokéAPI.
   - El archivo `seed.js` solo almacena campos básicos (`id`, `name`, `types`, `sprites`) y **no incluye `stats`**. En consecuencia, los Pokémon de Gen 1 devueltos desde esa ruta llegaban con `stats: []`, perdiendo sus estadísticas base en la vista de detalle o generando inconsistencias entre el listado y el detalle.

## Decisión
1. **Caché LRU real O(1)**:
   - Implementar la caché sobre `LruCache<string, PokemonDetail>` de `@portfolio/shared` (basada en `Map` con complejidad O(1) en `get`, `set` y evicción).
   - Toda lectura válida (`get`) ejecuta `delete(key)` + `set(key, entry)` para promover la entrada a la posición más reciente (MRU), verificando TTL (`15 min`).
   - Toda escritura (`set`) actualiza la posición MRU y expulsa la primera clave del iterador (`keys().next().value`) únicamente cuando `size > maxSize`.
   - La persistencia secundaria en `localStorage` se realiza de forma throttled, validando cada entrada con Zod v4 al rehidratar y respetando el mismo `maxSize` y TTL.

2. **Estrategia Cache-First / Network-First y Seed solo en error**:
   - Flujo normal: `Caché LRU válida -> PokéAPI v2 (validada con Zod v4) -> Guardar en Caché LRU`.
   - La semilla Gen 1 (`POKEMON_SEED`, tipada en `entities/pokemon`) se consulta **exclusivamente en el bloque `catch`** cuando falla la llamada a PokéAPI (offline, timeout o error `5xx`).
   - Las respuestas provenientes de la semilla incluyen metadato `source: "seed"` para mostrar un aviso no bloqueante de modo offline y **no se insertan en la caché LRU**, evitando persistir registros sin `stats` cuando la conexión se recupere.

## Consecuencias
- **Positivas:**
  - Política LRU auténtica en O(1) verificable mediante pruebas unitarias de promoción y evicción.
  - Estadísticas base (`stats`) completas e íntegras para los 151 Pokémon de Gen 1 y generaciones posteriores en condiciones normales de red.
  - Resiliencia offline preservada para Gen 1 sin degradar la experiencia online.
- **Negativas:**
  - En el primer acceso sin caché a una página de Gen 1 se realizan peticiones reales a PokéAPI en lugar de leer datos locales instantáneos (mitigado mediante peticiones en paralelo, `Skeleton` en `StateBoundary`, TanStack Query `staleTime` y persistencia LRU).
