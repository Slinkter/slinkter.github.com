# Spec 01 — Perfil de GitHub (`github-profile`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito
Consolidar y modernizar las capacidades de `myprojectapi01` (GitExplorer), `myprojectapi05` (GitHub Profiler) y `apps/gitpulse` dentro de **DevBites** (`/projects/devbites/`), permitiendo buscar desarrolladores en GitHub sin token, inspeccionar su perfil en formato **Bento Grid** junto a sus repositorios recientes y gestionar de forma transparente el límite de peticiones de la API pública.

## 2. Arquitectura FSD y contratos
- **`entities/developer`**:
  - **Esquemas Zod v4 (`jitless`)**: `GitHubUserSchema`, `GitHubSearchResponseSchema`, `GitHubRepoSchema`.
  - **Adaptadores**: `toDeveloperProfile(raw)` y `toDeveloperRepo(raw)` para aislar la UI del formato crudo de GitHub REST API.
  - **Repositorio**: `DeveloperRepository` implementado sobre `createHttpClient` (`@portfolio/shared`) con lectura de cabeceras `X-RateLimit-Remaining` y `X-RateLimit-Reset`, más caché local (ver [ADR-0002](../adr/0002-github-unauthenticated-caching.md)).
  - **Queries TanStack Query v5**: `useDeveloperSearchQuery(query)`, `useDeveloperProfileQuery(username)`, `useDeveloperReposQuery(username)` con `staleTime` de 15 minutos (`900_000 ms`).
- **`features/github-profile`**:
  - Validación de username mediante la expresión regular oficial de GitHub:
    ```ts
    export const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
    ```
  - Entrada de búsqueda con debounce (`350 ms`) y cancelación automática vía `AbortSignal` de TanStack Query.
  - Perfiles sugeridos de acceso rápido en estado inicial (sin realizar peticiones innecesarias al montar si el usuario no ha buscado).
- **`widgets/developer-bento`**:
  - Tarjeta principal de perfil (avatar, nombre, `@login`, bio, empresa/ubicación, blog validado como `http:`/`https:`, enlace externo a GitHub con `rel="noopener noreferrer"`).
  - Tarjetas métricas Bento (repositorios públicos, seguidores, seguidos, gists).
  - Lista de repositorios recientes (máximo 6 ordenados por actualización reciente, lenguaje principal, estrellas y enlace externo).
  - Punto de integración con `dev-recommendations` para visualizar y asignar postres/recetas recomendados al desarrollador.

## 3. Reglas de negocio y manejo de estados
1. **Validación previa**: si el usuario intenta navegar directamente o enviar un username que no cumple `GITHUB_USERNAME_REGEX`, se muestra un mensaje de validación en el formulario sin disparar ninguna llamada HTTP.
2. **Búsqueda incremental**: solo ejecuta `GET /search/users?q={term}&per_page=8` cuando el término limpio tiene al menos 2 caracteres tras el debounce.
3. **Rate-limit de GitHub (`403` / `429`)**:
   - Cuando `X-RateLimit-Remaining === "0"` o la respuesta devuelve `403`/`429` con mensaje de cuota agotada, el repositorio lanza `AppError` tipado (`code: 'RATE_LIMITED'`, `resetAt`).
   - Si existe una entrada en caché local para ese perfil, se muestra el perfil cacheado acompañado de un banner de aviso no bloqueante indicando la hora aproximada de restablecimiento.
   - Si no hay copia en caché, se muestra un estado específico de rate-limit con la hora estimada de reinicio, botón de reintento y enlace para seguir explorando recetas.
4. **Estados obligatorios**: `loading` (skeletons proporcionales al Bento Grid para evitar CLS), `empty` (sin coincidencias), `error` (404 usuario inexistente o fallo de red con reintento) y `rate-limited`.

## 4. Requisitos de accesibilidad (WCAG 2.2 AA)
- Campo de búsqueda con `<label>` visible o accesible, `type="search"`, `aria-describedby` para reglas de formato/errores y botón explícito de limpiar búsqueda.
- Región `aria-live="polite"` para anunciar cantidad de resultados, errores de validación o avisos de rate-limit.
- Contraste mínimo 4.5:1 usando únicamente tokens semánticos `--ds-*` de `@portfolio/ui`.
- Navegación completa por teclado (`Tab`, `Enter`) en tarjetas de resultado y enlaces de repositorios.

## 5. Criterios de aceptación (Given / When / Then)

### Escenario 1: Búsqueda válida con debounce
- **Given** que el visitante está en la página principal de DevBites (`/projects/devbites/`)
- **When** escribe `"octocat"` en el buscador de desarrolladores y transcurren `350 ms`
- **Then** la aplicación ejecuta una única consulta validada con Zod contra GitHub API, anuncia el número de resultados en una región `aria-live="polite"` y muestra las tarjetas con avatar y `@login`.

### Escenario 2: Username con formato inválido bloqueado en cliente
- **Given** que el visitante introduce un username inválido (por ejemplo `"-usuario--invalido"` o con espacios/símbolos `@#$`) y envía la consulta
- **When** el formulario valida el texto contra `GITHUB_USERNAME_REGEX`
- **Then** muestra un mensaje de error claro asociado al input (`aria-invalid="true"`) y **no** realiza ninguna petición HTTP a la API de GitHub.

### Escenario 3: Visualización de perfil Bento Grid y repositorios recientes
- **Given** que el visitante selecciona un resultado o navega a `/projects/devbites/dev/octocat`
- **When** finalizan las consultas de perfil y repositorios
- **Then** se renderiza el Bento Grid con avatar, bio, métricas (repos, seguidores, seguidos) y la lista de repositorios recientes con lenguaje y estrellas, validando cada payload con Zod v4.

### Escenario 4: Aviso claro ante rate-limit de GitHub
- **Given** que la API de GitHub responde `403` o `429` con cabecera `X-RateLimit-Remaining: 0` y `X-RateLimit-Reset`
- **When** el visitante busca un usuario o abre un perfil
- **Then** la interfaz muestra un aviso claro de límite temporal alcanzado con la hora legible de restablecimiento (y conserva datos cacheados si existen para ese username) sin romper la aplicación.

### Escenario 5: Usuario no encontrado (`404`)
- **Given** que el visitante navega a `/projects/devbites/dev/usuarioqueprobablementenoexiste999`
- **When** la API responde `404 Not Found`
- **Then** se muestra un `EmptyState` / `ErrorState` recuperable indicando que el perfil no existe en GitHub junto con un botón para volver al buscador.
