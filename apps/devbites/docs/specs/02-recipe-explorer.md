# Spec 02 — Explorador de Recetas y Postres (`recipe-explorer`)

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito
Explorar recetas y ver su detalle, con foco en la categoría **Dessert**. El catálogo es local y usa el formato de TheMealDB.

## 2. Arquitectura FSD y contratos
- **`entities/recipe`**:
  - **Esquemas Zod v4 (`jitless`)**:
    - `MealDbSummarySchema`: `idMeal`, `strMeal`, `strMealThumb`.
    - `MealDbDetailSchema`: campos base + `strCategory`, `strArea`, `strInstructions`, `strSource`, `strYoutube`, `strTags` y los campos `strIngredient1..20` / `strMeasure1..20`.
    - `MealDbFilterResponseSchema` y `MealDbSearchResponseSchema` para las listas.
  - **Adaptador (`toRecipeSummary`, `toRecipeDetail`)**:
    - Normaliza los 20 pares `strIngredientN` / `strMeasureN` ignorando valores nulos o vacíos en un arreglo tipado `ingredients: Array<{ id: string; name: string; measure: string }>`.
    - Divide `strInstructions` en pasos legibles eliminando saltos vacíos.
    - Valida que `sourceUrl` (`strSource`) y `videoUrl` (`strYoutube`) usen exclusivamente protocolo `https:` o `http:` antes de exponerse en enlaces.
  - **Repositorio**: `createRecipeRepository` (contrato `RecipeRepository`) (ver [ADR-0001](../adr/0001-themealdb-recipe-adapter.md)).
  - **Queries TanStack Query v5**: `useRecipesByCategoryQuery(category)`, `useRecipeSearchQuery(query)`, `useRecipeDetailQuery(recipeId)`.
- **`widgets/recipe-explorer` y `pages/recipe-detail`**:
  - Búsqueda de recetas con debounce (`350 ms`) sincronizada con query params (`?q=` y `?category=`).
  - Chips rápidos: **`Dessert`** (por defecto), `Cake`, `Chocolate`, `Pie`, `Tart` e `Ice Cream`.
  - **Checklist interactiva de ingredientes** en `/recipe/:id` (alias `/recipes/:id`): permite marcar o desmarcar cada ingrediente en la preparación actual, mostrando progreso (`X de N ingredientes listos`) y un botón para reiniciar la checklist.
- **Presentación**:
  - Cuadrícula responsive de tarjetas de receta con imagen (`loading="lazy"`, `aspect-video` o `aspect-square` para evitar CLS), título, categoría, botón de favorito y acción de recomendar al desarrollador activo.
  - Vista de detalle con imagen principal, etiquetas, checklist de ingredientes, instrucciones paso a paso y enlace externo seguro a la fuente original (`strSource`) o video de referencia (`strYoutube`) cuando esté disponible.

## 3. Reglas de negocio y manejo de estados
1. **Categoría por defecto**: al entrar en `/projects/devbites/` sin parámetro `?q=`, se carga automáticamente la categoría `Dessert`.
2. **Prioridad de filtro**: si existe un término `?q=` no vacío (mínimo 2 caracteres), se ejecuta búsqueda por nombre (`search.php?s={query}`); al limpiar la búsqueda vuelve a la categoría activa.
3. **Checklist interactiva**: el estado marcado de ingredientes vive en memoria, por receta,, sin afectar el estado global de favoritos.
4. **Enlace seguro a fuente original**: si `strSource` existe y es URL válida, se renderiza el enlace `"Ver fuente original"` con `target="_blank" rel="noopener noreferrer"`; si es nulo o inválido, se ofrece enlace alternativo a `strYoutube` si existe, o se omite sin mostrar enlaces rotos.
5. **Estados obligatorios**: `loading` (skeleton cards y skeleton detalle), `empty` (búsqueda sin coincidencias con botón `"Explorar postres"`) y `error` (error de red o esquema Zod con botón `"Reintentar"`).

## 4. Requisitos de accesibilidad (WCAG 2.2 AA)
- Chips de categorías agrupados en `role="group"` con `aria-label="Categorías rápidas"` y estado `aria-pressed` en cada chip.
- Checklist construida con `<input type="checkbox">` nativo y `<label>` explícito para cada ingrediente y medida.
- Contador de resultados anunciado mediante `aria-live="polite"`.
- Enlaces externos con texto claro e indicación de apertura en nueva pestaña para lectores de pantalla.

## 5. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial centrada en postres (`Dessert`)
- **Given** que el visitante accede a `/projects/devbites/` sin parámetros de búsqueda
- **When** finaliza la carga inicial desde `RecipeRepository`
- **Then** el chip `Dessert` aparece activo (`aria-pressed="true"`) y se muestra la cuadrícula de postres del catálogo demo, validados con Zod.

### Escenario 2: Búsqueda de recetas y cambio de categoría rápida
- **Given** que el visitante está en el explorador de recetas
- **When** escribe `"chocolate"` en el buscador y espera el debounce (`350 ms`)
- **Then** la URL se actualiza con `?q=chocolate`, se muestran las recetas coincidentes y, si no hay resultados, aparece un `EmptyState` con opción de volver a `Dessert`.

### Escenario 3: Vista de detalle y checklist interactiva de ingredientes
- **Given** que el visitante abre una receta en `/projects/devbites/recipe/2`
- **When** hace clic o presiona `Espacio` sobre 2 checkboxes de ingredientes en la checklist
- **Then** ambos ingredientes quedan marcados visualmente (estado completado), el contador de progreso actualiza `"2 de N ingredientes listos"` y los pasos de preparación permanecen visibles.

### Escenario 4: Enlace seguro a fuente original
- **Given** que la receta consultada incluye un `strSource` válido con protocolo `https:`
- **When** se renderiza la vista de detalle
- **Then** aparece el enlace `"Ver fuente original"` con `target="_blank"` y `rel="noopener noreferrer"`; si `strSource` es `null` o inválido, no se renderiza un enlace roto.
