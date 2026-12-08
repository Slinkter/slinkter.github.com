# Spec 04 — Clima del visitante y hora local + clima por persona

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito y alcance
Integrar `@portfolio/weather` (Open-Meteo, `ADR-0004` raíz) en **dos niveles complementarios** dentro de **SocialGallery**:
1. **Clima del visitante en el header:** widget `<WeatherWidget />` compartido en `AppShell`, con **Lima, Perú (`-12.0464, -77.0428`, `America/Lima`)** por defecto y geolocalización del navegador únicamente bajo clic explícito del usuario (**"Usar mi ubicación"**).
2. **Hora local + clima en vivo junto a la ubicación de cada persona:** en las tarjetas del directorio (o resumen compacto) y en la ficha de perfil de la persona seleccionada, usando las coordenadas `address.geo.lat` y `address.geo.lng` provenientes de JSONPlaceholder, con **saneamiento estricto** y **fallback seguro** cuando las coordenadas estén fuera de rango o no sean válidas.

## 2. Saneamiento de coordenadas y cálculo de hora local
- **Validación de rango geográfico (`sanitizeGeoCoordinates`):**
  - Convierte `lat` y `lng` (string o number) a `number` y verifica `Number.isFinite(lat) && Number.isFinite(lng)`.
  - Valida rango válido WGS84: `-90 <= lat <= 90` y `-180 <= lng <= 180`.
  - Si alguna coordenada está vacía, es `NaN`, `Infinity` o queda fuera de rango, se considera **inválida** y **no** se realiza petición HTTP a Open-Meteo.
- **Consulta a Open-Meteo (para coordenadas válidas):**
  - Usa el repositorio/hook de `@portfolio/weather` parametrizado por `(lat, lng)` con `timezone=auto` y `staleTime: 15 min` en TanStack Query (clave `['weather', 'geo', latRounded, lngRounded]`).
  - La temperatura (`°C`), condición meteorológica (código WMO mapeado a español e icono semántico) y zona horaria IANA (`timezone`) se validan con Zod v4 (`jitless`).
- **Hora local en vivo:**
  - Si Open-Meteo devuelve un identificador IANA válido (p. ej. `Asia/Kolkata` o `America/New_York`), se formatea la hora actual mediante `Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit", timeZone })` (actualizada cada 60 s sin re-fetchear la API).
  - Si `timeZone` no está disponible o falla `Intl.DateTimeFormat`, se muestra `"Hora local no disponible"` sin lanzar excepciones.

## 3. Criterios de aceptación (Given / When / Then)

### Escenario 1: Clima del visitante en el header (privacidad y fallback Lima)
- **Given** que el usuario carga SocialGallery por primera vez.
- **When** se renderiza el header de la aplicación.
- **Then** no se invoca `navigator.geolocation` automáticamente; `<WeatherWidget />` muestra el clima actual de **Lima, Perú** y ofrece el botón explícito **"Usar mi ubicación"**.
- **When** el usuario pulsa **"Usar mi ubicación"** y deniega el permiso en el navegador.
- **Then** el widget mantiene los datos de **Lima, Perú** y muestra un aviso claro y no bloqueante informando que se conservó la ubicación predeterminada.

### Escenario 2: Clima y hora local en la ubicación de una persona con coordenadas válidas
- **Given** que una persona del directorio tiene `address.city = "Gwenborough"` y coordenadas válidas `lat = "-37.3159"`, `lng = "81.1496"`.
- **When** se visualiza la tarjeta/perfil de esa persona y Open-Meteo responde con temperatura, código WMO y zona horaria IANA.
- **Then** junto a la ubicación (`Gwenborough`) se muestran el icono y condición del clima, la temperatura en `°C` y la hora local formateada correspondiente a esa zona horaria.

### Escenario 3: Fallback seguro ante coordenadas fuera de rango o malformadas
- **Given** que una persona tiene coordenadas inválidas o fuera de rango (p. ej. `lat = "125.4"`, `lng = "-210.0"`, `lat = "N/A"` o campos ausentes).
- **When** el componente de ubicación evalúa las coordenadas mediante `sanitizeGeoCoordinates`.
- **Then** **no** se realiza ninguna llamada a Open-Meteo con coordenadas inválidas.
- **And** junto al nombre de la ciudad se muestra un badge de fallback seguro (`"Ubicación sin clima en vivo"` / `"Coordenadas fuera de rango"`) sin romper la vista ni contaminar la consola con errores HTTP 400.

### Escenario 4: Degradación ante fallo o rate-limit de Open-Meteo en una persona
- **Given** que las coordenadas de la persona son válidas, pero Open-Meteo devuelve un error 5xx, timeout o fallo de red.
- **When** la consulta de clima por coordenadas falla tras los reintentos configurados.
- **Then** la ficha de la persona y sus publicaciones permanecen totalmente visibles; el bloque de ubicación conserva la ciudad/dirección y muestra un estado compacto `"Clima temporalmente no disponible"` con opción discreta de reintento.

### Escenario 5: Control de tráfico en el directorio
- **Given** que el directorio muestra 10 personas simultáneamente.
- **When** se renderiza la lista de tarjetas.
- **Then** las consultas a Open-Meteo aprovechan la caché compartida de TanStack Query (`staleTime: 15 min`, redondeo a 2 decimales en clave de caché) y solo consultan en vivo para las personas visibles o seleccionadas, evitando ráfagas innecesarias de peticiones duplicadas.
