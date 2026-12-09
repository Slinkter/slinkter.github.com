# Spec 01: Catálogo, búsqueda, filtros y detalle de producto

> **Modo demo (ADR-0009):** la app no usa la red. El catálogo es local (`FALLBACK_PRODUCTS`), los cambios se guardan en `localStorage` y el clima es simulado.

## Propósito
Explorar el catálogo de **NexShop** (`/projects/nexshop/`), buscar, filtrar, ordenar y ver el detalle de cada producto con su stock.

## Alcance FSD
- **Entities:** `entities/product` (`productSchema`, `createSandboxProductRepository`, `FALLBACK_PRODUCTS`, `ProductCard`).
- **Pages:** `pages/catalog` (`/`) y `pages/product-detail` (`/product/:id`).

## Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga del catálogo
- **Given** un visitante.
- **When** entra en `/projects/nexshop/`.
- **Then** ve los productos activos del catálogo local, con los cambios guardados en `nexshop-sandbox-inventory-v1`.

### Escenario 2: Búsqueda, categoría y orden
- **Given** el catálogo en pantalla.
- **When** escribe en el buscador (debounce de 300 ms), elige una categoría o cambia el orden (destacados, precio o valoración).
- **Then** la lista se actualiza; si no hay coincidencias, aparece un estado vacío con la opción de limpiar filtros.

### Escenario 3: Carga incremental
- **Given** más de 12 resultados.
- **When** pide cargar más productos.
- **Then** se muestran 12 más y el botón desaparece al llegar al total.

### Escenario 4: Detalle e imágenes
- **Given** un producto.
- **When** abre `/product/:id`.
- **Then** ve la galería, la descripción, el stock y un selector de cantidad limitado al stock.
- **And** solo se aceptan imágenes locales (`data:image/svg+xml`); cualquier otra se sustituye por `SAFE_PRODUCT_PLACEHOLDER_URL`.

### Escenario 5: Accesibilidad
- Todos los controles tienen etiqueta y foco visible, con los tokens de `@portfolio/ui` y sin desbordamiento horizontal en móvil.
