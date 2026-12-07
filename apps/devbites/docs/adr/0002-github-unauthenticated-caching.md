# ADR-0002: Estrategia de caché y manejo de rate-limit para GitHub API sin token

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptado

## Contexto
DevBites se despliega como una aplicación 100% estática en GitHub Pages (`/projects/devbites/`). De acuerdo con la línea base de seguridad ([ADR raíz 0005](../../../../docs/adr/0005-stack-and-security-baseline.md)), está prohibido incluir o exponer tokens personales de GitHub (`PAT`) en el código del cliente.

Sin autenticación, la API REST pública de GitHub impone límites estrictos por dirección IP:
- **60 peticiones por hora** para endpoints generales (`/users/:username`, `/users/:username/repos`).
- **10 peticiones por minuto** para el endpoint de búsqueda (`/search/users`).

Una búsqueda interactiva sin protección ni caché agotaría rápidamente esta cuota durante una demostración o evaluación, provocando errores `403 Forbidden` / `429 Too Many Requests`.

## Decisión
Implementar una estrategia multicapa en `entities/developer` y `features/github-profile` para minimizar el consumo de cuota y ofrecer una experiencia degradada clara cuando se alcance el límite:

1. **Filtrado previo en cliente**:
   - Debounce de **350 ms** en el buscador de desarrolladores y cancelación de solicitudes obsoletas mediante `AbortSignal`.
   - Longitud mínima de **2 caracteres** para consultar `/search/users`.
   - Validación sintáctica previa con la regex oficial de GitHub (`/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i`) antes de solicitar un perfil puntual (`/users/:username`), evitando llamadas condenadas al `404`.
2. **Caché larga en dos niveles**:
   - **TanStack Query v5**: `staleTime` de **15 minutos (`900_000 ms`)**, `gcTime` de **60 minutos**, `retry: false` ante errores `4xx` (`403`, `404`, `422`, `429`) y `refetchOnWindowFocus: false`.
   - **Caché persistente local**: caché LRU en `localStorage` (`devbites:gh-cache:v1`, límite de entradas acotado y TTL de **30 minutos**) compartida con `@portfolio/shared` para servir perfiles y repositorios consultados recientemente incluso tras recargar la página.
3. **Detección explícita y aviso claro de rate-limit**:
   - El adaptador HTTP inspecciona las cabeceras `X-RateLimit-Remaining` y `X-RateLimit-Reset` (epoch en segundos) y captura respuestas `403` / `429` para producir un `AppError` tipado (`code: 'RATE_LIMITED'`, `resetAt: Date`).
   - Si existe una copia en caché local para ese perfil (aunque haya expirado su TTL), se presenta junto a un banner informativo no bloqueante indicando que los datos provienen de caché y la hora estimada de restablecimiento.
   - Si no hay copia en caché, se muestra un estado dedicado de límite alcanzado con la hora legible de reinicio, botón de reintento y sugerencia para continuar explorando recetas o perfiles cacheados.
4. **Entorno de pruebas determinista**:
   - Todas las pruebas unitarias, de integración y E2E usan **MSW** para interceptar GitHub API (incluyendo respuestas `403`/`429` con cabeceras de rate-limit), evitando consumir cuota real en CI.

## Alternativas consideradas
- **Proxy serverless (Firebase Functions / Cloudflare Workers) con token**: descartado para mantener la app 100% estática en GitHub Pages sin infraestructura obligatoria ni mantenimiento de secretos en runtime.
- **Solicitar al usuario introducir su propio PAT en UI**: descartado por fricción innecesaria y riesgo de seguridad al almacenar tokens sensibles en `localStorage`.

## Consecuencias
- **Positivas**:
  - Consumo mínimo de peticiones reales a GitHub durante navegación normal.
  - Cero exposición de credenciales en el repositorio o bundle de producción.
  - Experiencia resiliente y transparente ante `403`/`429` sin pantallas en blanco ni errores crípticos.
- **Negativas**:
  - Los perfiles consultados pueden mostrar datos con hasta 15–30 minutos de antigüedad respecto al estado en tiempo real de GitHub; se mitiga con un botón manual de `"Actualizar"` disponible cuando la cuota no está agotada.
