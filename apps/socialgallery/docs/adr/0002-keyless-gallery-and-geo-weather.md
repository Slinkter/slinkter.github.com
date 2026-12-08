# ADR-0002: Galería TheCatAPI sin API key y saneamiento de coordenadas geo para Open-Meteo

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Estado
Aceptado — 2026-12-07

## Contexto
**SocialGallery** fusiona dos integraciones con restricciones importantes de seguridad, privacidad y calidad de datos:
1. **TheCatAPI (`myprojectapi11` / `apps/cat-gallery`):** el código heredado permitía opcionalmente `VITE_CAT_API_KEY` para consultar `/v1/favourites` remotos, con fallback a `localStorage` cuando no había clave. En el nuevo monorepo estático desplegado en GitHub Pages (`ADR-0005` raíz), no debe dependerse de API keys privadas ni exponer secretos en el cliente.
2. **Clima y hora por ubicación (`@portfolio/weather` + JSONPlaceholder):** además del widget del visitante en el header (`ADR-0004` raíz), cada persona en JSONPlaceholder incluye `address.geo.lat` y `address.geo.lng`. Al ser datos sintéticos, algunas coordenadas pueden ser no numéricas o quedar fuera de los límites válidos WGS84 (`lat ∈ [-90, 90]`, `lng ∈ [-180, 180]`), provocando errores HTTP 400 en Open-Meteo si se envían sin validar.

## Decisión
1. **Modo keyless único en TheCatAPI + Zustand v5 persistido:**
   - `catRepository` consume únicamente `GET https://api.thecatapi.com/v1/images/search?limit=8` sin enviar cabecera `x-api-key` y valida la respuesta con **Zod v4 (`jitless`)**.
   - La gestión de favoritos se realiza 100% en cliente mediante un store **Zustand v5** (`useCatFavoritesStore`) con middleware `persist` sobre `localStorage` (clave `socialgallery.cat-favorites.v1`).
   - La rehidratación desde `localStorage` valida el payload con `z.array(FavoriteCatSchema).safeParse(...)` para descartar valores corruptos o manipulados sin romper la UI.
2. **Saneamiento estricto de coordenadas `geo` antes de consultar `@portfolio/weather`:**
   - Incorporar la función pura `sanitizeGeoCoordinates(lat, lng)` en `entities/person`:
     - Parsea cadenas/números, exige valores finitos y verifica `-90 <= lat <= 90` y `-180 <= lng <= 180`.
     - Devuelve un tipo discriminado `{ valid: true, lat: number, lng: number } | { valid: false, reason: 'invalid_format' | 'out_of_range' }`.
   - El hook de clima por persona (`useLocationWeather`) solo habilita la consulta a Open-Meteo (`@portfolio/weather`) cuando `valid === true`, redondeando a 2 decimales en la `queryKey` (`staleTime: 15 min`) para reutilizar caché.
   - Si las coordenadas son inválidas (o si Open-Meteo falla), la UI renderiza un **fallback seguro** junto a la ciudad (`"Ubicación sin clima en vivo"`), evitando peticiones 400 innecesarias y calculando la hora local con `Intl.DateTimeFormat` únicamente cuando existe un `timeZone` IANA válido.

## Alternativas consideradas
- **Soporte dual con `VITE_CAT_API_KEY` opcional en runtime:** descartado porque fragmenta la experiencia, complica las pruebas y sugiere uso de claves en cliente sin aportar valor en un portafolio público estático.
- **Enviar `geo.lat`/`geo.lng` directo a Open-Meteo y atrapar el 400:** descartado porque genera tráfico fallido evitable, errores en consola de navegador/Lighthouse y consumo innecesario de cuota pública.

## Consecuencias
- **Positivas:** cero secretos o API keys requeridas, favoritos funcionales offline, cero llamadas inválidas a Open-Meteo y comportamiento predecible ante datos sintéticos defectuosos.
- **Negativas:** los favoritos de gatos son locales al navegador del usuario (mitigado con indicador explícito de "Modo demo local").
