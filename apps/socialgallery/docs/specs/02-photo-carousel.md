# Spec 02 — Carrusel fotográfico accesible (Picsum Photos)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito y alcance
Integrar el flujo de `myprojectapi06` (Galería Picsum) dentro de **SocialGallery**, reemplazando la dependencia heredada de Material Tailwind por un carrusel fotográfico ligero, accesible por teclado y estilizado exclusivamente con **Tailwind CSS v4** (tokens semánticos de `@portfolio/ui`) y primitivos de `@portfolio/ui`.

## 2. Contratos de datos y API
- **Origen:** Picsum Photos (`https://picsum.photos/v2/list?page=1&limit=12`).
- **Validación:** esquema **Zod v4** (`jitless`) en `entities/photo` para validar `id`, `author`, `width`, `height`, `url` y `download_url`.
- **Optimización de imágenes:**
  - La entidad `Photo` expone URLs optimizadas de Picsum (`/id/:id/960/540` para la vista principal y `/id/:id/160/90` para miniaturas) evitando descargar imágenes originales de 4K–5K px y previniendo CLS mediante relación de aspecto fija (`aspect-video`).
  - La diapositiva activa carga con `loading="eager"` y `fetchPriority="high"`; las restantes utilizan `loading="lazy"` y `decoding="async"`.

## 3. Diseño e interacción accesible (WCAG 2.2 AA)
- Contenedor semántico `<section aria-roledescription="carrusel" aria-label="Galería fotográfica destacada">`.
- Controles obligatorios:
  - Botones **Anterior** y **Siguiente** con iconos Lucide (`ChevronLeft`, `ChevronRight`) y `aria-label` descriptivo.
  - Navegación por teclado cuando el carrusel o sus controles tienen foco:
    - `ArrowRight`: avanza a la siguiente fotografía (envuelve al inicio al llegar al final).
    - `ArrowLeft`: retrocede a la fotografía anterior (envuelve al final al estar en la primera).
    - `Home`: salta a la primera fotografía (`1`).
    - `End`: salta a la última fotografía (`N`).
  - Tira de indicadores / miniaturas seleccionables con `aria-label="Ir a foto X de N"` y `aria-current="true"` en la activa.
  - Región de estado `aria-live="polite"` (visualmente discreta o sincronizada con el pie de foto) que informa `"Foto X de N — Autor: <author>"`.
- **Movimiento reducido:** sin reproducción automática agresiva; si se ofrece modo autoplay opcional, inicia pausado cuando `prefers-reduced-motion: reduce` está activo y se pausa al recibir foco o `mouseenter`.

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial del carrusel con 12 fotografías
- **Given** que el usuario abre SocialGallery y `GET https://picsum.photos/v2/list?page=1&limit=12` responde con 200 OK y 12 ítems válidos según Zod.
- **When** finaliza la carga inicial.
- **Then** se muestra un `Skeleton` con `aspect-video` durante la espera (CLS = 0) y, al resolver, se renderiza la primera fotografía con su autor, dimensiones originales, enlace atribuido a Picsum y contador `1 / 12`.

### Escenario 2: Navegación por clic y por teclado
- **Given** que el carrusel muestra la fotografía `1 / 12`.
- **When** el usuario presiona el botón **Siguiente** o la tecla `ArrowRight` dentro de la región del carrusel.
- **Then** la vista cambia a la fotografía `2 / 12`, se actualiza `aria-current="true"` en el segundo indicador y la región `aria-live` anuncia el nuevo índice y autor.
- **When** el usuario presiona `Home` o `End`.
- **Then** el carrusel salta inmediatamente a la primera (`1 / 12`) o a la última fotografía (`12 / 12`), respectivamente.

### Escenario 3: Selección directa desde miniaturas
- **Given** que el carrusel muestra 12 miniaturas debajo del visor principal.
- **When** el usuario hace clic o activa con `Enter`/`Space` la miniatura #7.
- **Then** el visor principal muestra la fotografía #7 manteniendo el foco accesible y sin recargar la página.

### Escenario 4: Fallback ante imagen rota y error de API
- **Given** que una fotografía individual falla al cargar (`onError` de `<img>`) o la API de Picsum devuelve error HTTP / timeout.
- **When** ocurre un error en una imagen individual.
- **Then** se muestra un marcador de posición accesible con icono y texto alternativo indicando `"Imagen no disponible — <author>"` sin romper el layout ni impedir navegar a las demás fotos.
- **When** falla la petición inicial de la lista.
- **Then** `StateBoundary` / `ErrorState` informa el fallo de forma clara y ofrece un botón **"Reintentar galería"** que vuelve a consultar el repositorio.

### Escenario 5: Cambio de página / nuevo lote opcional
- **Given** que el carrusel está cargado en la página 1.
- **When** el usuario pulsa **"Cargar otro lote"** (siguiente página de Picsum) y la API responde con nuevas fotos.
- **Then** el carrusel reinicia el índice a `1 / N`, limpia selecciones previas y muestra el nuevo lote sin perder la estructura ni generar saltos de scroll.
