# Spec 01 — Directorio de personas, perfil y publicaciones

> **Modo demo (ADR-0009):** la app no usa la red. Los datos y el clima son locales (`src/app/demo.ts`); las URL y rutas de API de este documento solo describen el formato que simula esa capa.

## 1. Propósito y alcance
Explorar un directorio de personas de ejemplo en **SocialGallery** (`base: /projects/socialgallery/`), filtrar por nombre, correo o `username`, saltar en O(1) por ID o `username` y ver el perfil con sus publicaciones, cargados en paralelo.

## 2. Contratos de datos y API
- **Origen:** JSONPlaceholder (`https://jsonplaceholder.typicode.com`).
  - `GET /users` → lista completa de personas (`Person[]`).
  - `GET /users/:id` → detalle de una persona (`Person`).
  - `GET /posts?userId=:id` → publicaciones asociadas a la persona (`Post[]`).
- **Validación:** esquemas **Zod v4** (`jitless`) en `entities/person`, detrás de `personRepository` (`getUsers`, `getUserById`, `getUserPosts`), que usa `createHttpClient` de `@portfolio/shared`.
- **Caché e índice O(1):** sobre el listado de TanStack Query v5 (`staleTime: 15 min`), `buildDirectoryIndex` crea mapas por ID y por `username` normalizado.

## 3. Arquitectura FSD y rutas
- `entities/person`: esquemas Zod, tipos (`Person`, `PersonPost`) y `personRepository`.
- `features/directory-search`: `useDirectorySearch`, filtro instantáneo e índice O(1).
- `widgets/people-directory`: lista, perfil y publicaciones con degradación elegante.
- `pages/directory`: lee `:id` y sincroniza la ruta.
- **Rutas SPA (`basename="/projects/socialgallery/"`):**
  - `/` → directorio con la primera persona seleccionada.
  - `/person/:id` (alias `/people/:id`) → perfil de esa persona, con recarga SPA vía `404.html` + `restoreSpaPath()`.

## 4. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial del directorio de personas
- **Given** que el usuario accede a `/projects/socialgallery/` y la API `GET /users` responde con 200 OK y datos válidos según Zod.
- **When** se completa la carga del directorio.
- **Then** se renderizan las tarjetas de personas con inicial/avatar, identificador `#id`, nombre completo, `@username` y correo electrónico, mostrando el contador real de resultados disponibles y un skeleton accesible durante la espera.

### Escenario 2: Filtrado interactivo por nombre, correo o username
- **Given** que el directorio contiene la lista de personas cargada en memoria.
- **When** el usuario escribe un término en el campo de filtro (por ejemplo `"ana"` o `"demo2"`).
- **Then** la cuadrícula del directorio se actualiza al instante filtrando por `name`, `email` o `username` sin disparar nuevas peticiones HTTP y anuncia el nuevo conteo mediante región `aria-live="polite"`.
- **And** si ninguna persona coincide, se muestra un `EmptyState` claro con acción para limpiar el filtro.

### Escenario 3: Resolución O(1) por ID numérico o username exacto
- **Given** que el índice O(1) de `username -> id` está construido a partir de `['users']`.
- **When** el usuario busca `"4"` o `"demo4"` (sin distinguir mayúsculas) y envía la búsqueda.
- **Then** la aplicación resuelve el `userId` en O(1) sin recorrer linealmente los perfiles en el servidor, actualiza la ruta/selección al usuario correspondiente y dispara las consultas de perfil y publicaciones.

### Escenario 4: Carga paralela exitosa de perfil y publicaciones
- **Given** que se selecciona una persona con `id = 1` (clic en el directorio o acceso directo a `/people/1`).
- **When** se ejecutan en paralelo `GET /users/1` y `GET /posts?userId=1`.
- **Then** se muestra el perfil corporativo/social completo (nombre, alias, correo, teléfono, sitio web, empresa con lema y dirección) junto con su listado de publicaciones y su contador total.

### Escenario 5: Degradación elegante si fallan las publicaciones
- **Given** que `GET /users/1` responde con 200 OK, pero `GET /posts?userId=1` falla (error 500, timeout o JSON inválido según Zod).
- **When** finalizan ambas consultas en paralelo.
- **Then** el perfil de la persona se renderiza completo y utilizable sin bloquear la pantalla.
- **And** en la sección de publicaciones se muestra un aviso no bloqueante (`ErrorState` inline con `role="status"`) indicando que no fue posible cargar las publicaciones junto con un botón **"Reintentar publicaciones"** que reejecuta únicamente la consulta de posts.

### Escenario 6: Persona no encontrada (404) o error de red en el perfil
- **Given** que el usuario navega a `/people/9999` o la petición `GET /users/:id` falla por red.
- **When** la consulta de perfil concluye con error 404 o fallo de red.
- **Then** se muestra un estado vacío/error específico (`NotFound` para 404 o `ErrorState` recuperable con botón **"Reintentar"** para fallos de red) y un enlace/botón para volver al directorio.

### Escenario 7: Accesibilidad WCAG 2.2 AA y diseño sin Material Tailwind
- **Given** cualquier usuario navegando exclusivamente con teclado o lector de pantalla en tema claro u oscuro.
- **When** recorre el campo de búsqueda, las tarjetas del directorio y el detalle de publicaciones.
- **Then** todos los controles son elementos nativos o primitivos de `@portfolio/ui`, muestran anillo de foco visible, usan tokens semánticos Tailwind v4 de `@portfolio/ui` con contraste >= 4.5:1, y el elemento seleccionado expone `aria-pressed="true"` o `aria-current="true"`.
