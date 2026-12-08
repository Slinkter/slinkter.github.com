# ADR-0004: Widget de clima compartido (`@portfolio/weather`) con Open-Meteo y fallback Lima

## Contexto
El proyecto histórico `myprojectapi08` usaba OpenWeatherMap (requiere API key privada y proxy serverless). El nuevo portafolio es 100% estático en GitHub Pages y requiere un widget de clima presente en las 4 apps con clima actual, pronóstico por hora, datos de ubicación y privacidad en geolocalización.

## Decisión
Crear el paquete `@portfolio/weather` desacoplado detrás de un repositorio y adaptador para **Open-Meteo** (`https://api.open-meteo.com/v1/forecast`, HTTPS gratuito sin API key):
- Valida las respuestas con Zod v4 y mapea códigos WMO a condiciones legibles y semánticas (`clear`, `cloudy`, `rain`, `storm`, `snow`, `fog`, `wind`).
- **Privacidad de geolocalización:** al cargar usa por defecto **Lima, Perú (`-12.0464, -77.0428`, `America/Lima`)** y solo invoca `navigator.geolocation.getCurrentPosition` tras una acción explícita del usuario ("Usar mi ubicación"). Si el usuario la niega, no está soportada o falla, mantiene Lima con un aviso claro y no bloqueante.
- Permite además consultar coordenadas arbitrarias (usado por `SocialGallery` para mostrar clima y hora junto a cada ubicación de usuario) y expone `useWeather()` con TanStack Query para que cada app adapte sus recomendaciones al clima real.

## Consecuencias
- **Positivas:** cero secretos en el cliente, cumplimiento estricto de privacidad, 1 sola implementación testeada para las 4 apps.
- **Negativas:** depende de la disponibilidad pública de Open-Meteo (mitigado con caché de 15 min y estado de error recuperable con reintento).
