# Spec 04: Merchandising por clima y aviso de envío

> **Modo demo (ADR-0009):** la app no usa la red. El catálogo es local (`FALLBACK_PRODUCTS`), los cambios se guardan en `localStorage` y el clima es simulado.

## Propósito
Recomendar productos según el clima (`@portfolio/weather`) y avisar sobre el envío en catálogo y checkout.

## Alcance FSD
- **Features:** `features/weather-merchandising` (función pura `getWeatherMerchandising(weather, products, limit)`).
- **Widgets:** `widgets/weather-promo-banner` (catálogo) y `<WeatherWidget />` en `widgets/nexshop-layout`.
- **Pages:** `pages/checkout` muestra el mismo aviso de envío.

## Criterios de aceptación (Given / When / Then)

### Escenario 1: Privacidad
- **Given** la primera visita.
- **When** se monta la app.
- **Then** usa Lima, Perú, sin pedir geolocalización; solo la pide si el usuario pulsa `"Usar mi ubicación"`.

### Escenario 2: Sugerencias
- **Given** el clima y el catálogo cargados.
- **When** se muestra `"Recomendado para el clima de hoy"`.
- **Then** aparecen hasta 4 productos activos con stock, ordenados por categorías y palabras clave del perfil climático y luego por valoración.

### Escenario 3: Aviso de envío
- Con `storm`, `rain`, `snow` o `fog`: `"Posible demora de 24 h por clima"` (aviso `warning`).
- Con otras condiciones: `"Envío estándar rápido disponible (24–48 h)"` (aviso `success`).
- Sin datos de clima: `"Envío estándar estimado (24–48 h)"`. La compra nunca se bloquea.
