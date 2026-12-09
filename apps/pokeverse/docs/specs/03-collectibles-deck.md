# Spec 03 — `collectibles-deck`: Colección unificada de favoritos (`/collection`)

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito
Unificar los favoritos de Pokémon y de personajes en una colección persistente en `/collection` (`/projects/pokeverse/collection`) con Zustand v5 y `localStorage` (ver [ADR-0002](../adr/0002-unified-collectible-favorites.md)).

## 2. Alcance en FSD
- `features/collectibles-deck`:
  - Tipo `CollectibleItem` (`universe: "pokemon" | "character"`), clave compuesta `toCollectibleKey(universe, id)` (`"pokemon:25"`, `"character:25"`) y esquemas Zod v4 (`collectibleListSchema`).
  - Store `useCollectiblesStore` (creado con `createCollectiblesStore`), persistido con `readStorage`/`writeStorage` en `pokeverse-deck-v1`: `items`, `toggleCollectible`, `removeCollectible`, `clearByUniverse`, `clearAll`, `isCollected`, `hydrate`.
  - `<FavoriteToggleButton />`, usado en las tarjetas y fichas de ambos universos.
- `pages/collection`:
  - Vista `/collection` con filtros por universo, conteo y acciones de gestión.

## 3. Reglas de negocio y contrato técnico
1. **Sin colisión de IDs entre universos**: Pokémon `#25` y Personaje `#25` poseen claves compuestas distintas y pueden coexistir en la colección.
2. **Hidratación segura**: al leer desde `localStorage`, cada elemento pasa por validación Zod; las entradas corruptas se descartan silenciosamente sin romper el arranque de la aplicación. Si `localStorage` no está disponible (modo privado/cuota excedida), la store opera en memoria sin lanzar excepciones no capturadas.
3. **Acceso directo y recarga SPA**: navegar o recargar `/projects/pokeverse/collection` restaura la ruta mediante `restoreSpaPath()` y muestra los coleccionables persistidos de inmediato.
4. **Accesibilidad**: `<FavoriteToggleButton />` usa `aria-pressed={isCollected}` y `aria-label` explícito (por ejemplo, `"Añadir a Pikachu a tu colección"` / `"Quitar a Pikachu de tu colección"`).

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Añadir y quitar coleccionables de ambos universos
- **Given** el usuario explora Pokémon y personajes de Rick and Morty.
- **When** marca como favorito al Pokémon `#25` (Pikachu) y al personaje `#25` (Armothy).
- **Then** ambos quedan almacenados en la colección sin sobrescribirse entre sí y el contador de `/collection` en la navegación muestra `2`.

### Escenario 2: Persistencia tras recarga en ruta profunda
- **Given** el usuario tiene elementos guardados en su colección.
- **When** navega a `/projects/pokeverse/collection` y recarga la página del navegador.
- **Then** la aplicación restaura la ruta `/collection` y muestra todos los elementos guardados agrupables por universo.

### Escenario 3: Filtrado y gestión dentro de `/collection`
- **Given** la colección contiene al menos un Pokémon y un personaje de Rick and Morty.
- **When** el usuario cambia el filtro de vista entre `"Todos"`, `"Pokémon"` y `"Rick & Morty"`, o elimina un elemento individual.
- **Then** la vista actualiza el listado y el contador al instante, reflejando los cambios en `localStorage`.

### Escenario 4: Estado vacío con guía de navegación
- **Given** el usuario abre `/collection` sin elementos guardados (o tras vaciar su colección con confirmación).
- **When** se renderiza la página.
- **Then** se muestra `EmptyState` accesible con mensaje explicativo y un enlace/botón de acción para volver al explorador del multiverso.

### Escenario 5: Recuperación ante `localStorage` corrupto
- **Given** la clave `pokeverse-deck-v1` contiene JSON inválido o un esquema obsoleto/manipulado.
- **When** la aplicación inicializa `useCollectiblesStore`.
- **Then** la store descarta los datos inválidos, inicializa una colección vacía de forma segura y la app permanece totalmente operativa.
