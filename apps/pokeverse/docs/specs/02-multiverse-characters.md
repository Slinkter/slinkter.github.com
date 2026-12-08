# Spec 02 — `multiverse-characters`: Explorador de personajes de Rick and Morty

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito
Migrar y refactorizar `myprojectapi03` (Rick and Morty Explorer) a TypeScript 6 estricto, React 19, TanStack Query v5 y FSD dentro de PokeVerse, unificando el estilo visual con `@portfolio/ui` y conectándolo con `collectibles-deck`.

## 2. Alcance en FSD
- `entities/character`:
  - Esquemas Zod v4 (`jitless`) para el listado paginado, personaje individual y resumen de episodios de `https://rickandmortyapi.com/api/character`.
  - Modelos de dominio `CharacterSummary`, `CharacterDetail`, `CharacterStatus` (`"Alive" | "Dead" | "unknown"`), `CharacterLocation`.
- `features/multiverse-characters`:
  - `characterRepository` sobre `createHttpClient` (`@portfolio/shared`).
  - Hooks TanStack Query (`useCharactersList`, `useCharacterDetail`).
  - Controles de búsqueda por nombre, filtro por estado (`Todos`, `Alive`, `Dead`, `unknown`), paginación, `CharacterCard` y `CharacterDetailView`.

## 3. Reglas de negocio y contrato técnico
1. **Combinación de filtros y paginación**: los cambios en búsqueda por nombre o filtro de estado reinician automáticamente la página a `1`.
2. **Semántica de `404` en Rick and Morty API**: la API devuelve HTTP `404` cuando una combinación de `name` y `status` no tiene resultados. El repositorio debe traducir ese `404` en búsqueda filtrada a una respuesta paginada vacía (`results: []`, `totalPages: 0`) en lugar de un error fatal.
3. **Accesibilidad del estado**: el estado (`Alive`, `Dead`, `unknown`) nunca se comunica solo mediante color; incluye etiqueta textual clara e icono semántico con contraste WCAG 2.2 AA.
4. **Resolución de episodios sin N+1**: en la vista detalle, si se muestran nombres de episodios, se consultan en lote mediante el endpoint múltiple `/api/episode/[1,2,...]` validado con Zod (con límite visual razonable y expansión opcional).

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Listado paginado de personajes
- **Given** el usuario abre la pestaña o sección del Multiverso (Rick and Morty).
- **When** se consulta `GET /api/character?page=1`.
- **Then** se muestran skeletons accesibles mientras carga y luego tarjetas con retrato (`loading="lazy"`), nombre, especie, estado (`Alive`/`Dead`/`unknown`), última ubicación y botón de favorito.

### Escenario 2: Búsqueda por nombre y filtro por estado combinados
- **Given** el usuario se encuentra en el catálogo de personajes.
- **When** escribe `"Rick"` y selecciona el filtro de estado `"Alive"`.
- **Then** la petición incluye `name=rick&status=alive&page=1` (con debounce en texto) y solo se muestran personajes que cumplen ambos criterios.

### Escenario 3: Búsqueda sin resultados (HTTP 404 controlado)
- **Given** el usuario introduce un término inexistente (por ejemplo `"zzzz-inexistente"`).
- **When** Rick and Morty API responde `404`.
- **Then** la aplicación no muestra pantalla de error de fallo técnico, sino un `EmptyState` amigable con botón `"Limpiar filtros"` que restablece la vista.

### Escenario 4: Vista detalle con origen y episodios
- **Given** el usuario selecciona un personaje o recarga la ruta `/projects/pokeverse/characters/:id`.
- **When** se obtiene el detalle del personaje (y sus episodios asociados).
- **Then** se renderizan su imagen, estado, especie, género, planeta de origen, ubicación actual y la lista de episodios en los que aparece, junto al botón para guardar en `collectibles-deck`.

### Escenario 5: Error real de red o respuesta inválida
- **Given** la API de Rick and Morty devuelve `5xx`, timeout o un JSON incompatible con el esquema Zod.
- **When** falla la carga del listado o del detalle.
- **Then** `StateBoundary` muestra `ErrorState` con mensaje descriptivo en español y un botón `"Reintentar"` funcional.
