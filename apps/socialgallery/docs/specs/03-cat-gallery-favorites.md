# Spec 03 — Galería de gatos y favoritos sin API key

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito y alcance
Rescatar la experiencia de `myprojectapi11` (CatCloud) y `apps/cat-gallery` dentro de **SocialGallery**, ofreciendo una galería visual de gatos desde TheCatAPI que funciona **100% sin API key** (modo demo keyless) y permite guardar y gestionar favoritos localmente con persistencia en navegador.

## 2. Contratos de datos y estado
- **Origen:** TheCatAPI (`https://api.thecatapi.com/v1/images/search?limit=8`).
  - Sin cabecera `x-api-key` ni variables secretas en el cliente (`ADR-0005` raíz y `ADR-0002` de la app).
- **Validación:** esquema **Zod v4** (`jitless`) en `entities/cat` validando `id`, `url`, `width` y `height` (opcionales en algunos registros, con valores por defecto seguros).
- **Estado de favoritos (Zustand v5 + `localStorage`):**
  - Store `useCatFavoritesStore` en `features/cat-gallery` con middleware `persist` bajo la clave `socialgallery.cat-favorites.v1`.
  - Al rehidratar desde `localStorage`, los datos se validan con un esquema Zod (`safeParse`); si están corruptos o no cumplen el contrato, se descartan de forma segura inicializando en `[]` sin lanzar excepciones.
  - Almacena entidades `FavoriteCat` (`id`, `url`, `addedAt`) preservando el orden de inserción (los más recientes primero) y evitando duplicados por `id`.

## 3. Diseño e interfaz
- Selector de vista por pestañas accesibles (`role="tablist"`):
  - **Explorar (8)**: cuadrícula responsiva de gatos aleatorios con botón **"Nuevos gatos"** para refrescar el lote vía TanStack Query.
  - **Favoritos (N)**: cuadrícula con los gatos guardados localmente, insignia de conteo actualizada en vivo y botón opcional **"Limpiar favoritos"** cuando `N > 0`.
- Insignia discreta informativa de **Modo Demo Local** (`Badge` de `@portfolio/ui`) explicando que los favoritos se guardan en este navegador sin requerir cuenta ni API key.
- Botón de favorito en cada tarjeta con estado explícito (`aria-pressed={isFavorite}`, `aria-label="Agregar a favoritos"` / `"Quitar de favoritos"`).

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial en modo sin API key
- **Given** que el usuario navega a la sección Galería de gatos sin ninguna clave configurada en entorno.
- **When** se ejecuta `GET https://api.thecatapi.com/v1/images/search?limit=8`.
- **Then** la petición se envía sin cabecera `x-api-key`, se muestran 8 tarjetas en una cuadrícula responsiva (con `Skeleton` mientras carga) y se indica de forma clara que los favoritos operan en modo local sin API key.

### Escenario 2: Agregar y quitar un gato de favoritos con persistencia
- **Given** que el usuario visualiza un gato en la pestaña **Explorar** que aún no está en favoritos (`aria-pressed="false"`).
- **When** hace clic o presiona `Enter`/`Space` en su botón de favorito.
- **Then** el botón pasa a `aria-pressed="true"`, el contador de la pestaña **Favoritos** se incrementa en 1, el gato aparece en la pestaña **Favoritos** y la lista queda persistida en `localStorage`.
- **When** el usuario recarga la página completa del navegador.
- **Then** al abrir la pestaña **Favoritos**, el gato guardado sigue presente con su imagen y botón para quitarlo.

### Escenario 3: Pestaña de Favoritos vacía y almacenamiento corrupto
- **Given** que el usuario no tiene gatos guardados (o `localStorage` contiene JSON inválido en la clave `socialgallery.cat-favorites.v1`).
- **When** abre la pestaña **Favoritos**.
- **Then** la aplicación no falla ni lanza errores no capturados; muestra un `EmptyState` amigable con un botón directo **"Explorar gatos"** para regresar a la pestaña principal.

### Escenario 4: Refrescar lote de gatos y manejo de rate-limit o error de red
- **Given** que el usuario está en la pestaña **Explorar**.
- **When** pulsa **"Nuevos gatos"** y la API responde 200 OK.
- **Then** se renderiza un nuevo lote de 8 imágenes manteniendo intactos los favoritos ya guardados (si algún gato del nuevo lote ya estaba guardado, su botón aparece marcado como favorito).
- **When** TheCatAPI responde con error HTTP (p. ej. `429` o `5xx`) o fallo de red.
- **Then** se muestra un `ErrorState` recuperable con botón **"Reintentar"** sin afectar el acceso a la pestaña **Favoritos**, que sigue completamente funcional offline/local.
