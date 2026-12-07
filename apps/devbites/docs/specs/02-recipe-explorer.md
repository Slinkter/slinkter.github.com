# Spec 02 — Explorador de Recetas y Postres (`recipe-explorer`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito
Rescatar la experiencia de exploración y detalle de recetas de `myprojectapi09` y `apps/food-recipe`, migrando el origen de datos a **TheMealDB API** (`https://www.themealdb.com/api/json/v1/1/`, HTTPS gratuito sin API key) con foco principal en la categoría **Dessert** y soporte para búsqueda general de recetas.

## 2. Arquitectura FSD y contratos
- **`entities/recipe`**:
  - **Esquemas Zod v4 (`jitless`)**:
    - `MealDbSummarySchema`: `idMeal`, `strMeal`, `strMealThumb`.
    - `MealDbDetailSchema`: campos base + `strCategory`, `strArea`, `strInstructions`, `strSource`, `strYoutube`, `strTags` y los campos `strIngredient1..20` / `strMeasure1..20`.
    - `MealDbCategorySchema`: `idCategory`, `strCategory`, `strCategoryThumb`.
  - **Adaptador (`toRecipeSummary`, `toRecipeDetail`)**:
    - Normaliza los 20 pares `strIngredientN` / `strMeasureN` ignorando valores nulos o vacíos en un arreglo tipado `ingredients: Array<{ id: string; name: string; measure: string }>`.
    - Divide `strInstructions` en pasos legibles eliminando saltos vacíos.
    - Valida que `sourceUrl` (`strSource`) y `videoUrl` (`strYoutube`) usen exclusivamente protocolo `https:` o `http:` antes de exponerse en enlaces.
  - **Repositorio**: `RecipeRepository` implementado por `MealDbRecipeRepository` (ver [ADR-0001](../adr/0001-themealdb-recipe-adapter.md)).
  - **Queries TanStack Query v5**: `useRecipesByCategoryQuery(category)`, `useRecipeSearchQuery(query)`, `useRecipeDetailQuery(recipeId)`.
- **`features/recipe-explorer`**:
  - Búsqueda de recetas con debounce (`350 ms`) sincronizada con query params (`?q=` y `?category=`).
  - Chips de categorías rápidas destacando **`Dessert`** como categoría inicial por defecto, junto a accesos rápidos (p. ej. `Breakfast`, `Vegetarian`, `Pasta`, `Seafood`).
  - **Checklist interactiva de ingredientes** en `/recipes/:recipeId`: permite marcar o desmarcar cada ingrediente en la preparación actual, mostrando progreso (`X de N ingredientes listos`) y un botón para reiniciar la checklist.
- **`widgets/recipe-grid` y `widgets/recipe-detail-view`**:
  - Cuadrícula responsive de tarjetas de receta con imagen (`loading="lazy"`, `aspect-video` o `aspect-square` para evitar CLS), título, categoría, botón de favorito y acción de recomendar al desarrollador activo.
  - Vista de detalle con imagen principal, etiquetas, checklist de ingredientes, instrucciones paso a paso y enlace externo seguro a la fuente original (`strSource`) o video de referencia (`strYoutube`) cuando esté disponible.

## 3. Reglas de negocio y manejo de estados
1. **Categoría por defecto**: al entrar en `/projects/devbites/recipes` sin parámetro `?q=`, se carga automáticamente la categoría `Dessert`.
2. **Prioridad de filtro**: si existe un término `?q=` no vacío (mínimo 2 caracteres), se ejecuta búsqueda por nombre (`search.php?s={query}`); al limpiar la búsqueda vuelve a la categoría activa.
3. **Checklist interactiva**: el estado marcado de ingredientes es local al detalle de la receta en sesión (o persistido de forma ligera por `recipeId`), sin afectar el estado global de favoritos.
4. **Enlace seguro a fuente original**: si `strSource` existe y es URL válida, se renderiza el enlace `"Ver fuente original"` con `target="_blank" rel="noopener noreferrer"`; si es nulo o inválido, se ofrece enlace alternativo a `strYoutube` si existe, o se omite sin mostrar enlaces rotos.
5. **Estados obligatorios**: `loading` (skeleton cards y skeleton detalle), `empty` (búsqueda sin coincidencias con botón `"Explorar postres"`) y `error` (error de red o esquema Zod con botón `"Reintentar"`).

## 4. Requisitos de accesibilidad (WCAG 2.2 AA)
- Chips de categorías agrupados en `role="group"` con `aria-label="Categorías rápidas"` y estado `aria-pressed` en cada chip.
- Checklist construida con `<input type="checkbox">` nativo y `<label>` explícito para cada ingrediente y medida.
- Contador de resultados anunciado mediante `aria-live="polite"`.
- Enlaces externos con texto claro e indicación de apertura en nueva pestaña para lectores de pantalla.

## 5. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial centrada en postres (`Dessert`)
- **Given** que el visitante accede a `/projects/devbites/recipes` sin parámetros de búsqueda
- **When** finaliza la carga inicial desde `RecipeRepository`
- **Then** el chip `Dessert` aparece activo (`aria-pressed="true"`) y se muestra la cuadrícula de postres obtenidos desde TheMealDB y validados con Zod.

### Escenario 2: Búsqueda de recetas y cambio de categoría rápida
- **Given** que el visitante está en el explorador de recetas
- **When** escribe `"chocolate"` en el buscador y espera el debounce (`350 ms`)
- **Then** la URL se actualiza con `?q=chocolate`, se muestran las recetas coincidentes y, si no hay resultados, aparece un `EmptyState` con opción de volver a `Dessert`.

### Escenario 3: Vista de detalle y checklist interactiva de ingredientes
- **Given** que el visitante abre una receta en `/projects/devbites/recipes/52893`
- **When** hace clic o presiona `Espacio` sobre 2 checkboxes de ingredientes en la checklist
- **Then** ambos ingredientes quedan marcados visualmente (estado completado), el contador de progreso actualiza `"2 de N ingredientes listos"` y los pasos de preparación permanecen visibles.

### Escenario 4: Enlace seguro a fuente original
- **Given** que la receta consultada incluye un `strSource` válido con protocolo `https:`
- **When** se renderiza la vista de detalle
- **Then** aparece el enlace `"Ver fuente original"` con `target="_blank"` y `rel="noopener noreferrer"`; si `strSource` es `null` o inválido, no se renderiza un enlace roto.
