# Spec 01: Catálogo, Búsqueda, Filtros y Detalle de Producto

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Propósito
Permitir a cualquier visitante explorar el catálogo de **NexShop** (`/projects/nexshop/`), buscar productos, filtrar por categoría y consultar el detalle completo de cada artículo con disponibilidad real de stock tanto en **Modo Sandbox/Demo** (DummyJSON + fallback FakeStore + cambios locales en memoria/storage) como en **Modo Firebase** (Firestore), validando toda entrada y respuesta externa con **Zod v4**.

## Alcance FSD
- **Entities:** `entities/product` (tipos de dominio, esquemas Zod, fábrica normalizadora `ProductSchema`).
- **Features:** `features/catalog` (repositorios duales, hooks TanStack Query `useProducts`, `useCategories`, `useProductSearch`, barra de búsqueda, filtros y modal/vista de detalle).
- **Pages:** `pages/CatalogPage` (`/projects/nexshop/`), `pages/ProductDetailPage` (`/projects/nexshop/product/:id`).

## Criterios de Aceptación (Given / When / Then)

### Escenario 1: Carga inicial del catálogo en Modo Sandbox/Demo (sin claves Firebase)
- **Given** que no existen variables `VITE_FIREBASE_*` configuradas en el entorno.
- **When** el usuario accede a `/projects/nexshop/`.
- **Then** la aplicación activa automáticamente el modo Sandbox/Demo, muestra un indicador discreto `"Modo Demo (Sandbox)"` en la cabecera, solicita el catálogo paginado a `https://dummyjson.com/products` validado con Zod v4 y renderiza la cuadrícula de productos con imagen `https://`, título, categoría, precio formateado, valoración e indicador de stock.

### Escenario 2: Fallback automático ante caída de DummyJSON
- **Given** que el repositorio está en modo Sandbox/Demo y `dummyjson.com` responde con error HTTP (`>= 500`), timeout o JSON inválido según el esquema Zod.
- **When** se ejecuta la consulta de catálogo o categorías.
- **Then** el adaptador conmuta automáticamente al fallback de **FakeStore API** (`https://fakestoreapi.com/products`), adapta los campos al contrato de dominio `Product` (asignando stock simulado determinista si no viene en el payload) y muestra los productos sin romper la interfaz.
- **And** si ambos proveedores fallan, `<StateBoundary />` muestra un `<ErrorState />` accesible con botón `"Reintentar"`.

### Escenario 3: Carga y sincronización en Modo Firebase
- **Given** que todas las variables `VITE_FIREBASE_*` requeridas están presentes y válidas.
- **When** el usuario abre el catálogo.
- **Then** el repositorio lee los productos desde la colección `products` de Firestore validando cada documento con Zod; si la colección está vacía, ofrece estado vacío claro o catálogo base inicial sin errores de consola.

### Escenario 4: Búsqueda con debounce y filtro por categoría
- **Given** que el catálogo está cargado en pantalla.
- **When** el usuario escribe un término en el campo de búsqueda (con debounce de 300 ms) y/o selecciona una categoría en el selector accesible.
- **Then** la lista se actualiza manteniendo sincronizados los parámetros de búsqueda (sin recargar la página), muestra el conteo de resultados y, si no hay coincidencias, renderiza `<EmptyState />` con acción `"Limpiar filtros"`.

### Escenario 5: Paginación / carga incremental
- **Given** que existen más productos disponibles que el tamaño de página (`limit = 12`).
- **When** el usuario pulsa `"Cargar más productos"` o cambia de página.
- **Then** se conserva el scroll estable (sin saltos CLS), se muestran skeletons mientras carga el siguiente bloque y el botón se oculta o deshabilita al alcanzar el total.

### Escenario 6: Detalle de producto y validación de URLs de imagen
- **Given** que el usuario selecciona un producto de la cuadrícula (por clic o teclado `Enter`).
- **When** se abre la vista o modal de detalle (`/projects/nexshop/product/:id`).
- **Then** se muestran galería de imágenes (únicamente URLs validadas con protocolo `https://`, sustituyendo cualquier URL inválida por un placeholder seguro), descripción completa, stock disponible, selector de cantidad acotado a `[1, stock]` y botón `"Añadir al carrito"` (deshabilitado con etiqueta `"Agotado"` si `stock === 0`).

### Escenario 7: Accesibilidad y diseño responsive
- **Given** navegación únicamente por teclado o lector de pantalla en móvil, tablet y escritorio.
- **When** el usuario recorre filtros, tarjetas y detalle.
- **Then** todos los controles tienen `aria-label` o `<label>` explícito, foco visible (`focus-visible`), contraste >= 4.5:1 con tokens de `@portfolio/ui` y la cuadrícula adapta columnas (`1 / 2 / 3 / 4`) sin desbordamiento horizontal.
