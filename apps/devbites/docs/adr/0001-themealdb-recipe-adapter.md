# ADR-0001: Uso de TheMealDB detrás de un repositorio intercambiable frente a Forkify v1

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptado

## Contexto
Las aplicaciones históricas `myprojectapi09` y `apps/food-recipe` consumían la API pública de **Forkify v1** (`http://forkify-api.herokuapp.com/api`). Durante la auditoría técnica se identificaron varias limitaciones incompatibles con la versión v2 del portafolio:
1. **Seguridad y despliegue HTTPS**: Forkify v1 sirve recursos por `http://` sin cifrado (incluyendo URLs de imágenes), lo que genera alertas de *mixed content* en GitHub Pages (`https://`) y entra en conflicto con una política CSP estricta.
2. **Disponibilidad e infraestructura legacy**: el servicio alojado en `herokuapp.com` presenta latencia irregular y falta de evolución.
3. **Ajuste al dominio de DevBites**: DevBites requiere un catálogo rico y confiable de **postres (`Dessert`)**, categorías rápidas e ingredientes estructurados con sus medidas para construir una checklist interactiva. Forkify v1 limita el endpoint de listado a un subconjunto fijo de términos de búsqueda y no ofrece un filtrado nativo por categoría `Dessert`.

## Decisión
Adoptar **TheMealDB API** (`https://www.themealdb.com/api/json/v1/1/`) como proveedor inicial de recetas para DevBites, encapsulado en `entities/recipe` detrás de un contrato **`RecipeRepository`** y validado con esquemas **Zod v4 (`jitless`)**:
- **Endpoints utilizados**:
  - `filter.php?c=Dessert` (catálogo principal de postres).
  - `search.php?s={query}` (búsqueda por nombre de receta).
  - `lookup.php?i={id}` (detalle completo con ingredientes, medidas, instrucciones y `strSource`).
  - `list.php?c=list` / `categories.php` (categorías rápidas).
- **Adaptador desacoplado**: `MealDbRecipeRepository` transforma el formato plano de TheMealDB (`strIngredient1..20` y `strMeasure1..20`) en una colección normalizada `ingredients: RecipeIngredient[]`, sanitiza/valida URLs (`https:` / `http:`) y oculta totalmente los nombres de campos externos a las capas `features/`, `widgets/` y `pages/`.
- **Intercambiabilidad**: el dominio consume únicamente la interfaz `RecipeRepository` y tipos normalizados (`RecipeSummary`, `RecipeDetail`), permitiendo reemplazar o combinar TheMealDB con otro proveedor en el futuro modificando solo el adaptador en `entities/recipe`.

## Alternativas consideradas
- **Mantener Forkify v1**: descartado por enlaces `http://`, menor estabilidad y ausencia de categoría `Dessert` nativa.
- **Forkify v2 / Spoonacular / Edamam**: Spoonacular y Edamam exigen API key privada (incompatible con una SPA estática en GitHub Pages sin exponer secretos); Forkify v2 requiere clave para operaciones extendidas y tiene menor variedad curada de postres con metadatos consistentes que TheMealDB.

## Consecuencias
- **Positivas**:
  - HTTPS nativo sin clave API ni secretos en el cliente.
  - Catálogo abundante de postres, imágenes `https://www.themealdb.com/images/...`, país/área culinaria, instrucciones y fuente original.
  - Aislamiento completo de la UI mediante `RecipeRepository` + Zod v4, fácil de simular con MSW en pruebas.
- **Negativas**:
  - Requiere un adaptador específico para agrupar los 20 pares `strIngredientN` / `strMeasureN` y filtrar cadenas vacías.
  - Algunas recetas públicas de TheMealDB tienen `strSource` nulo o vacío, por lo que la UI debe tratar el enlace a fuente original como opcional con fallback seguro.
