# Spec 04 — Maridaje de Postres por Clima (`weather-pairing`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## 1. Propósito
Integrar el paquete compartido `@portfolio/weather` ([ADR raíz 0004](../../../../docs/adr/0004-shared-weather-open-meteo.md)) en **DevBites** para mostrar las condiciones meteorológicas actuales del visitante y sugerir automáticamente un postre o receta acorde a la temperatura y clima en curso.

## 2. Arquitectura FSD y contratos
- **Dependencia compartida**: `@portfolio/weather` (`useWeather`, `<WeatherWidget />`, tipos `WeatherData` y `WeatherCondition`).
- **`features/weather-pairing`**:
  - Función pura y testeable `getWeatherPairingProfile(weather)`:
    - Retorna `{ mode: 'fresh', label, reason, keywords }` cuando `weather.temperatureC >= 23` **y** `weather.condition` no es `'rain' | 'storm' | 'snow' | 'fog'`.
    - Retorna `{ mode: 'cozy', label, reason, keywords }` cuando `weather.temperatureC < 23` **o** la condición climática corresponde a `'rain' | 'storm' | 'snow' | 'fog'`.
  - Selector determinista `pickWeatherSuggestedRecipe(recipes, profile)`:
    - Selecciona del catálogo de postres (`Dessert` de TheMealDB) la mejor coincidencia por palabras clave del perfil (`fresh`: tart, cheesecake, mousse, ice, lemon, berry, fruit, tiramisu; `cozy`: chocolate, brownie, crumble, pie, pudding, cake, apple, cinnamon, cookie).
    - Si ninguna palabra clave coincide en el subconjunto disponible, selecciona de forma determinista el primer elemento del catálogo según un índice estable derivado del perfil (`fresh` / `cozy`) para evitar respuestas vacías.
- **`widgets/weather-pairing-banner`**:
  - Renderiza el `<WeatherWidget />` compartido (temperatura, condición, ubicación actual y botón explícito `"Usar mi ubicación"`).
  - Renderiza a su lado la tarjeta **"Postre sugerido para este clima"** con:
    - Badge contextual (`"Fresco y ligero"` si `mode === 'fresh'`, `"Horneado y reconfortante"` si `mode === 'cozy'`).
    - Explicación breve legible (ej. `"26 °C y cielo despejado en Lima: ideal para un postre fresco"` o `"17 °C con lluvia: momento perfecto para algo horneado"`).
    - Miniatura, nombre del postre sugerido, enlace directo a `/recipes/:recipeId` y botones rápidos de **Favorito** y **Recomendar a desarrollador activo**.

## 3. Privacidad y resiliencia
1. **Privacidad de geolocalización**: en cumplimiento estricto de `@portfolio/weather`, al cargar la app **nunca** se invoca `navigator.geolocation.getCurrentPosition` de forma automática; el valor inicial es siempre **Lima, Perú** (`-12.0464, -77.0428`, `America/Lima`). Solo se solicita permiso si el usuario hace clic explícito en `"Usar mi ubicación"`.
2. **Degradación elegante**:
   - Si el clima está cargando, se muestra un skeleton compacto sin provocar saltos de diseño (`CLS`).
   - Si Open-Meteo falla o no responde, `<WeatherWidget />` muestra su estado recuperable con reintento y el bloque de sugerencia ofrece igualmente un postre destacado por defecto con un aviso no bloqueante.

## 4. Requisitos de accesibilidad (WCAG 2.2 AA)
- Contenedor semántico `<section aria-labelledby="weather-pairing-heading">`.
- Uso exclusivo de tokens semánticos de `@portfolio/ui` para badges e indicadores de temperatura (sin depender únicamente del color para distinguir `"Fresco"` de `"Reconfortante"`, siempre acompañado de texto e icono `lucide-react` con `aria-hidden="true"`).
- Controles interactivos totalmente operables por teclado.

## 5. Criterios de aceptación (Given / When / Then)

### Escenario 1: Carga inicial respetando privacidad (Lima por defecto)
- **Given** que el visitante abre DevBites por primera vez
- **When** se monta `widgets/weather-pairing-banner`
- **Then** se consulta el clima para Lima, Perú (`-12.0464, -77.0428`) sin disparar ningún prompt de geolocalización del navegador.

### Escenario 2: Clima cálido (`>= 23 °C`) sugiere postre fresco
- **Given** que `useWeather()` devuelve `temperatureC: 26` y `condition: 'clear'`
- **When** se evalúa el maridaje sobre el catálogo de postres
- **Then** el banner muestra el perfil `"Fresco y ligero"`, explica el maridaje con `26 °C` y sugiere un postre frío/fresco con enlace a su detalle.

### Escenario 3: Clima frío (`< 23 °C`) o lluvia sugiere postre horneado/reconfortante
- **Given** que `useWeather()` devuelve `temperatureC: 24` y `condition: 'rain'` (o `temperatureC: 16` y `condition: 'cloudy'`)
- **When** se evalúa el maridaje sobre el catálogo de postres
- **Then** el banner selecciona el perfil `"Horneado y reconfortante"` y sugiere un postre cálido/horneado acorde.

### Escenario 4: Geolocalización explícita bajo demanda y permiso denegado
- **Given** que el visitante pulsa `"Usar mi ubicación"` y el navegador deniega el permiso de geolocalización
- **When** el widget procesa el rechazo
- **Then** mantiene el clima y la sugerencia basada en Lima, Perú mostrando un aviso claro y no bloqueante.

### Escenario 5: Fallo en la API de clima no bloquea DevBites
- **Given** que la consulta a Open-Meteo devuelve un error de red
- **When** se renderiza la página principal
- **Then** el widget de clima muestra un botón `"Reintentar"` y el visitante puede seguir buscando desarrolladores, explorando postres y gestionando favoritos sin errores fatales.
