# ADR-0001: Carga paralela perfil/publicaciones con TanStack Query v5 y degradación elegante

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptado — 2026-12-07

## Contexto
En el proyecto histórico `myprojectapi02` (y su evolución en `apps/workspace-crm`), la carga del perfil completo de usuario coordinaba `GET /users/:id` y `GET /posts?userId=:id` dentro de un thunk de Redux (`fetchUserProfileById`) usando `Promise.all` y capturando errores en la promesa de posts para devolver `[]` sin abortar el perfil. Además, `workspace-crm` mantenía un diccionario `cachedUsersByUsername` en Redux para búsquedas O(1) por `username`.

En **SocialGallery** estandarizamos el stack según el `ADR-0005` raíz (React 19 + TypeScript 6 + TanStack Query v5, sin Redux) y necesitamos conservar:
1. La **carga paralela** de usuario y publicaciones sin cascadas cliente-servidor (evitar esperar al usuario para pedir los posts).
2. La **degradación elegante** cuando falla `/posts?userId=:id` pero `/users/:id` tiene éxito.
3. La **resolución O(1)** por `username` o `id` sobre el directorio cacheado.

## Decisión
1. **Orquestación en `features/person-profile` con TanStack Query v5:**
   - El hook `usePersonProfile(userId)` ejecuta dos consultas en paralelo mediante `useQueries` (o dos `useQuery` habilitadas simultáneamente cuando `userId` es un entero positivo válido):
     - `['socialgallery', 'person', userId]` → `personRepository.getById(userId)` (crítica).
     - `['socialgallery', 'posts', { userId }]` → `postRepository.getByUserId(userId)` (secundaria, no bloqueante).
   - Ambos repositorios validan la respuesta con **Zod v4 (`jitless`)** usando `createHttpClient` de `@portfolio/shared`.
   - `userQuery` controla el estado principal de la ficha (`isLoading`, `isNotFound` para 404, `error` crítico con reintento).
   - `postsQuery` expone su propio estado independiente (`posts`, `isPostsLoading`, `postsError`, `refetchPosts`): si falla, el perfil se renderiza completo y la sección de publicaciones muestra un aviso inline recuperable sin ocultar los datos de la persona.
2. **Índice O(1) derivado de la caché de directorio:**
   - La consulta `['socialgallery', 'people']` (`staleTime: 15 min`) carga el directorio de `/users`.
   - Un selector puro memoizado (`buildUsernameIndex(people)`) construye un `Map<string, number>` con `username` normalizado (`trim().toLowerCase()`) → `id`, permitiendo resolver `resolvePersonQuery(input, index)` en **O(1)** sin almacenar copias redundantes en un store global.

## Alternativas consideradas
- **Un solo `useQuery` que ejecute `Promise.all` y devuelva `{ person, posts: [] }` en caso de error de posts (patrón literal de `workspace-crm`):** descartado porque oculta a TanStack Query el fallo parcial de posts, impidiendo reintentar solo `/posts` y perdiendo caché independiente por entidad.
- **Cargar posts de forma secuencial (`enabled: !!personQuery.data`):** descartado porque introduce un waterfall innecesario y duplica la latencia percibida cuando ambos endpoints aceptan el mismo `userId`.

## Consecuencias
- **Positivas:** cero waterfalls de red, reintento granular de publicaciones sin invalidar el perfil, caché compartida en TanStack Query y eliminación completa de Redux y thunks manuales.
- **Negativas:** la interfaz debe distinguir explícitamente entre estado de carga/error del perfil y estado parcial de publicaciones (resuelto mediante contratos claros en `usePersonProfile`).
