# Spec 03 — Galería de gatos y favoritos sin API key

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito y alcance
Galería de gatos de ejemplo en **SocialGallery**, sin API key, con favoritos guardados en el navegador.

## 2. Contratos de datos y estado
- **Formato simulado:** TheCatAPI (`images/search?limit=8`), sin cabecera `x-api-key`.
- **Validación:** `CatImageRawListSchema` en `entities/photo`, detrás de `galleryRepository.getCatImages`.
- **Favoritos:** `useFavoritesStore` en `features/gallery-favorites`, persistido con `readStorage`/`writeStorage` en `socialgallery-favs-v1`. Reúne gatos (`cat:<id>`) y fotos del carrusel (`picsum:<id>`), sin duplicados y con los más recientes primero. Los datos corruptos se descartan.

## 3. Diseño e interfaz
- `widgets/cat-gallery` (en `/gallery`): cuadrícula de 8 gatos, botón **"Cargar nuevos gatos"** y badge **"Modo demo local · Sin API key"**.
- Botón de favorito en cada tarjeta con `aria-pressed` y `aria-label` descriptivo.
- `pages/favorites` (`/favorites`): gestión de los favoritos guardados.

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial
- **Given** que el usuario abre `/gallery`.
- **When** se carga el lote.
- **Then** ve 8 tarjetas (con `Skeleton` mientras carga).

### Escenario 2: Favoritos persistentes
- **Given** un gato que no es favorito.
- **When** pulsa su botón de favorito.
- **Then** pasa a `aria-pressed="true"`, sube el contador de la navegación y aparece en `/favorites`, también después de recargar.

### Escenario 3: Favoritos vacíos o almacenamiento corrupto
- **Given** que no hay favoritos o `socialgallery-favs-v1` tiene JSON inválido.
- **When** abre `/favorites`.
- **Then** ve un estado vacío, sin errores.

### Escenario 4: Rate-limit y errores
- **When** el repositorio recibe un `rateLimit`.
- **Then** muestra `FALLBACK_CAT_IMAGES` con un aviso y la opción de reintentar.
- **When** ocurre otro error.
- **Then** muestra un `ErrorState` con **"Reintentar"** y un enlace a los favoritos.
