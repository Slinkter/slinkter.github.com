# Spec 04: Merchandising por Clima y Aviso Dinámico de Envío (`@portfolio/weather`)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Propósito
Integrar el paquete compartido `@portfolio/weather` en **NexShop** para ofrecer recomendaciones contextuales de productos basadas en las condiciones meteorológicas actuales y mostrar un aviso logístico dinámico de envío en el catálogo y el checkout, respetando la privacidad de geolocalización (Lima por defecto + solicitud explícita).

## Alcance FSD
- **Packages:** `@portfolio/weather` (`useWeather`, `<WeatherWidget />`, condiciones normalizadas: `clear`, `cloudy`, `rain`, `storm`, `snow`, `fog`, `wind`).
- **Features:** `features/weather-merchandising` (motor puro de mapeo clima -> categorías/palabras clave sugeridas + cálculo de mensaje logístico de envío).
- **Widgets:** `widgets/WeatherMerchandisingBanner` (sección en catálogo) y `widgets/ShippingWeatherNotice` (aviso en resumen de checkout).

## Criterios de Aceptación (Given / When / Then)

### Escenario 1: Carga inicial respetando privacidad de ubicación
- **Given** que el usuario visita `/projects/nexshop/` por primera vez.
- **When** se monta la página principal.
- **Then** `@portfolio/weather` consulta automáticamente el clima para **Lima, Perú** (`-12.0464, -77.0428`) sin invocar `navigator.geolocation` de forma automática.
- **And** solo cuando el usuario pulsa explícitamente `"Usar mi ubicación"` en `<WeatherWidget />`, se solicitan coordenadas reales con fallback no bloqueante a Lima si el permiso es denegado.

### Escenario 2: Sugerencias de productos según el clima actual
- **Given** que `useWeather()` devuelve una condición meteorológica válida y existe catálogo cargado.
- **When** se evalúa el bloque `"Recomendado para el clima de hoy"` sobre la barra/sección de merchandising.
- **Then** la función pura de mapeo prioriza productos compatibles con el clima actual (por ejemplo: `rain`/`storm`/`fog` -> accesorios, cuidado personal, hogar/tech de interior; `clear`/`wind` -> gafas, deporte, fragancias, moda ligera; `cloudy`/`snow` -> cuidado de piel, ropa/hogar cálido) mostrando hasta 4 tarjetas con un motivo legible (ej. `"Ideal para día lluvioso"`).
- **And** si el catálogo activo no contiene coincidencias exactas por categoría/etiqueta, selecciona productos destacados mejor valorados sin dejar la sección vacía ni rota.

### Escenario 3: Aviso dinámico de envío en catálogo y checkout
- **Given** el resumen de compra en `/projects/nexshop/checkout` (y el banner superior del catálogo).
- **When** la condición actual es adversa (`storm`, `rain`, `snow` o `fog`).
- **Then** se muestra un aviso semántico de advertencia (token `warning` de `@portfolio/ui`) indicando posible demora logística (ej. `"Clima con lluvia/tormenta: el envío estándar puede demorar 24 h adicionales"`), sin bloquear la compra.
- **When** la condición actual es favorable (`clear`, `cloudy`, `wind`).
- **Then** se muestra un aviso informativo/positivo (token `success` de `@portfolio/ui`) confirmando `"Envío estándar rápido disponible (24–48 h)"`.

### Escenario 4: Degradación elegante ante fallo de Open-Meteo
- **Given** que el servicio Open-Meteo no responde o devuelve error.
- **When** el usuario navega por el catálogo o completa el checkout.
- **Then** `<WeatherWidget />` muestra su estado de error recuperable con botón `"Reintentar"`, el aviso de envío degrada a `"Envío estándar estimado (24–48 h)"` y ninguna función crítica de compra queda bloqueada.
