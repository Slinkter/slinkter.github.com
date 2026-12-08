# ADR-0002: Colección unificada de favoritos con repositorio desacoplado y Zustand v5

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptada (Fase 2 — Diseño de `apps/pokeverse`).

## Contexto
PokeVerse fusiona dos universos independientes:
- `myprojectapi07` / `apps/pokedex`, que gestionaba favoritos mediante Redux Toolkit (`favoritesSlice.js`) con un array plano de IDs numéricos (`number[]`) y llamadas directas a `localStorage` dentro del reducer.
- `myprojectapi03` (Rick and Morty Explorer), cuyos personajes también utilizan IDs numéricos autoincrementales (`1, 2, 3...`).

Mantener ese enfoque presenta tres problemas:
1. **Colisión de identificadores**: el Pokémon `#1` (Bulbasaur) y el personaje `#1` (Rick Sanchez) comparten el mismo ID numérico.
2. **Acoplamiento de almacenamiento y estado**: incrustar `localStorage` en el reducer dificulta las pruebas unitarias, la validación de esquema y un eventual cambio de backend.
3. **Divergencia de stack**: el ADR-0005 del monorepo estandariza Zustand v5 para estado cliente compartido y retira Redux Toolkit.

## Decisión
1. **Modelo de dominio discriminado y clave compuesta (`entities/collectible`)**:
   - Definir `CollectibleUniverse = "pokemon" | "character"` y una unión discriminada `CollectibleItem` con clave determinista `key = "${universe}:${id}"`.
   - Almacenar una instantánea mínima y tipada para renderizado inmediato en `/collection` (`id`, `universe`, `key`, `name`, `imageUrl`, `badges` [tipos o estado/especie], `addedAt`), validada con Zod v4 (`jitless`).

2. **Puerto de persistencia desacoplado**:
   - Definir la interfaz `CollectiblesRepository` (`load()`, `save(items)`, `clear()`).
   - Proveer `localStorageCollectiblesRepository` bajo la clave versionada `pokeverse:collectibles:v1`, con parsing defensivo y validación Zod elemento a elemento (descartando entradas corruptas y capturando errores de cuota/modo privado).
   - Proveer un repositorio en memoria para tests unitarios y de integración.

3. **Store Zustand v5 (`features/collectibles-deck`)**:
   - Crear una fábrica `createCollectiblesStore(repository)` que expone `items`, `toggleCollectible(item)`, `removeCollectible(key)`, `clearUniverse(universe)` y `clearAll()`.
   - Sincronizar los cambios con el repositorio inyectado fuera de componentes React, manteniendo la UI puramente declarativa.

## Consecuencias
- **Positivas:**
  - Cero colisiones entre Pokémon y personajes de Rick and Morty.
  - Vista `/collection` instantánea incluso sin conexión tras guardar favoritos.
  - Pruebas unitarias 100% deterministas inyectando el repositorio en memoria.
  - Alineación completa con FSD y ADR-0005 del monorepo.
- **Negativas:**
  - Los metadatos de la tarjeta guardada en `/collection` reflejan el momento en que se añadió (mitigado porque al pulsar la tarjeta se navega al detalle vivo de cada entidad).
