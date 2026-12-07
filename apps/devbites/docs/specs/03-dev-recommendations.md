# Spec 03 — Recomendaciones por Desarrollador y Favoritos (`dev-recommendations`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito
Materializar la propuesta central de **DevBites**: conectar perfiles reales de GitHub con el catálogo de postres y recetas, permitiendo que los desarrolladores consultados "pidan" o reciban recomendaciones de postres y conservando una lista de favoritos persistida en el navegador con contador global en la barra de navegación.

## 2. Arquitectura FSD y contratos
- **`features/dev-recommendations`**:
  - **Store Zustand v5 (`useDevBitesStore`)** con middleware `persist` sobre `localStorage` (clave versionada `devbites:v1:store`):
    - `activeDeveloper: DeveloperSummary | null` — último perfil de GitHub consultado para facilitar recomendaciones rápidas desde el explorador de recetas.
    - `favorites: RecipeSummary[]` — recetas/postres guardados como favoritos (sin duplicados por `id`).
    - `recommendationsByDev: Record<string, DevRecommendation[]>` — mapa indexado por `username` en minúsculas con entradas `{ recipe: RecipeSummary; note?: string; recommendedAt: string }`.
  - **Acciones del store**:
    - `setActiveDeveloper(developer)`
    - `toggleFavorite(recipe)` / `clearFavorites()`
    - `addRecommendation(username, recipe, note?)` / `removeRecommendation(username, recipeId)`
  - **Validación de entrada**: la nota opcional asociada a una recomendación se recorta (`trim`), tiene longitud máxima de 120 caracteres y se renderiza exclusivamente como texto plano en JSX (sin HTML sin sanitizar).
- **`widgets/navbar`** (integrado en `AppShell` de `@portfolio/ui`):
  - Enlace a **Favoritos** (`/favorites`) con un badge reactivo que muestra el número total de recetas favoritas (`favorites.length`).
- **`pages/FavoritesPage`** (`/favorites`):
  - Sección **Recetas Favoritas**: tarjetas de favoritos con acceso al detalle y botón para quitar.
  - Sección **Pedidos y Recomendaciones por Desarrollador**: agrupación por `@username` con enlace directo al perfil `/dev/:username`, las recetas recomendadas, la nota opcional y acción para eliminar cada recomendación.

## 3. Flujos de interacción bidireccional
1. **Desde un perfil de GitHub (`/dev/:username`)**:
   - Al abrir el perfil, se registra como `activeDeveloper`.
   - El widget del perfil muestra el bloque **"Postres recomendados / pedidos"** para ese usuario y un botón/selector **"Recomendar un postre"** que permite elegir entre postres sugeridos (o favoritos) y añadir una nota corta opcional.
2. **Desde una receta (`/recipes` o `/recipes/:recipeId`)**:
   - Cada tarjeta y vista de detalle ofrece:
     - Botón **"Favorito"** (alterna presencia en `favorites`).
     - Botón **"Recomendar a @{activeDeveloper.login}"** (si existe un desarrollador activo) o acceso para escribir/seleccionar un username válido con `GITHUB_USERNAME_REGEX`.
3. **Idempotencia**: recomendar la misma receta al mismo `username` actualiza la nota/fecha sin duplicar la tarjeta en la lista del desarrollador.

## 4. Reglas de negocio y persistencia
- La persistencia usa `localStorage` con manejo seguro de excepciones (si `localStorage` no está disponible o falla por cuota, el estado sigue funcionando en memoria sin romper la interfaz).
- Al rehidratar desde `localStorage`, se valida la estructura básica del estado para evitar errores ante datos corruptos.
- Estados obligatorios en `/favorites`: `empty` (cuando no hay ni favoritos ni recomendaciones, con accesos directos a Explorar postres y Buscar desarrolladores).

## 5. Requisitos de accesibilidad (WCAG 2.2 AA)
- Botón de favorito con `aria-pressed={isFavorite}` y `aria-label` descriptivo que incluya el título de la receta.
- Contador en navbar con texto accesible (ej. `aria-label="Favoritos: 3 recetas guardadas"`).
- Notificación visual discreta y región `aria-live="polite"` al guardar o quitar una recomendación para un desarrollador.
- Todos los botones de eliminación poseen etiquetas claras y confirmación visual inmediata.

## 6. Criterios de aceptación (Given / When / Then)

### Escenario 1: Alternar favorito y actualizar contador en navbar
- **Given** que el visitante tiene `0` favoritos guardados y visualiza una receta
- **When** pulsa el botón `"Agregar a favoritos"` de esa receta
- **Then** el botón cambia a `aria-pressed="true"`, el contador de favoritos en la barra de navegación muestra `1` y la receta aparece en `/projects/devbites/favorites`.

### Escenario 2: Persistencia tras recargar la página
- **Given** que el visitante ha guardado 2 recetas favoritas y ha recomendado 1 postre a `@octocat`
- **When** recarga la página del navegador en `/projects/devbites/favorites`
- **Then** las 2 recetas favoritas, el contador `2` en el navbar y la recomendación asociada a `@octocat` permanecen intactos desde `localStorage`.

### Escenario 3: Asociar recomendación de postre al perfil de GitHub consultado
- **Given** que el visitante ha consultado el perfil de `@octocat` (activo en sesión) y abre el detalle de un postre
- **When** pulsa `"Recomendar a @octocat"` e introduce una nota corta `"Ideal para deploy del viernes"`
- **Then** la recomendación queda guardada bajo `recommendationsByDev["octocat"]`, se anuncia en `aria-live="polite"` y aparece visible dentro de `/projects/devbites/dev/octocat`.

### Escenario 4: Eliminar favorito o recomendación
- **Given** que el visitante está en `/projects/devbites/favorites` con favoritos y recomendaciones existentes
- **When** pulsa `"Quitar"` en una recomendación de `@octocat`
- **Then** la recomendación desaparece de la lista del desarrollador inmediatamente y la actualización persiste en `localStorage`.
