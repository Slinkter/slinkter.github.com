# SocialGallery

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Aplicación frontend moderna del portafolio que unifica un **directorio social con búsqueda O(1) y clima/hora local por persona**, un **carrusel fotográfico accesible por teclado (Picsum Photos)** y una **galería visual keyless (TheCatAPI)** con **favoritos persistidos localmente**.

- **Ruta de despliegue:** `/projects/socialgallery/`
- **Stack:** React 19 · TypeScript 6 (estricto) · Vite 8 · Tailwind CSS v4 · TanStack Query v5 · Zustand v5 · React Router v7 · Zod v4 (`jitless`) · Lucide React · Vitest + Testing Library + MSW

## Funcionalidades principales

1. **Directorio Social & Perfil Resiliente (`/`, `/person/:id`)**
   - Búsqueda instantánea por nombre (`name`), alias (`username`) y correo electrónico (`email`).
   - Índice memoizado O(1) (`Map<number, Person>` y `Map<string, Person>`) para salto inmediato por ID numérico o `@username` exacto.
   - Carga paralela en TanStack Query v5 de `GET /users/:id` y `GET /posts?userId=:id`.
   - Degradación elegante: si fallan las publicaciones, el perfil completo se mantiene visible y se ofrece reintento independiente (**"Reintentar publicaciones"**).
2. **Clima del Visitante + Clima y Hora Local por Persona (`@portfolio/weather`)**
   - Widget `<WeatherWidget />` en el encabezado con **Lima, Perú** por defecto y geolocalización únicamente bajo clic explícito.
   - `<PersonLocationWeatherBadge />` junto a cada perfil mostrando temperatura, condición climática en español y reloj local actualizado cada 60 s sin bloquear la ficha si falla Open-Meteo.
   - Saneamiento WGS84 (`sanitizeGeoCoordinates` + `sanitizeCoordinates`) y mapeo de los IDs sintéticos 1..10 de JSONPlaceholder a ciudades reales del mundo.
3. **Carrusel Fotográfico Accesible (`/gallery`)**
   - Estilizado íntegramente en Tailwind CSS v4 (sin Material Tailwind), con URLs optimizadas de Picsum (`/id/:id/960/540` y `/id/:id/160/90`).
   - Navegación completa por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`), miniaturas seleccionables, región `aria-live="polite"`, fallback para imágenes rotas y cambio de lote.
4. **Galería TheCatAPI Keyless & Favoritos Locales (`/gallery`, `/favorites`)**
   - Consultas 100% sin `x-api-key` y respaldo local limpio ante HTTP 429 (rate-limit).
   - Store Zustand v5 persistido en `localStorage` (`socialgallery-favs-v1`) validado con Zod v4 al rehidratar, tolerante a datos corruptos y funcional offline.

## Scripts disponibles

Ejecutar desde la raíz del monorepo:

```bash
# Servidor de desarrollo
pnpm --filter @portfolio/socialgallery dev

# Lint estricto con fronteras FSD (--max-warnings 0)
pnpm --filter @portfolio/socialgallery lint

# Verificación de tipos TypeScript 6
pnpm --filter @portfolio/socialgallery typecheck

# Tests unitarios e integración con MSW y reporte de cobertura
pnpm --filter @portfolio/socialgallery test:coverage

# Build de producción (base: /projects/socialgallery/)
pnpm --filter @portfolio/socialgallery build
```

## Arquitectura (Feature-Sliced Design)

```text
app -> pages -> widgets -> features -> entities -> shared
```

Las fronteras entre capas están protegidas por `eslint.config.js` y documentadas en [CLAUDE.md](./CLAUDE.md), [ADR-0001](./docs/adr/0001-parallel-profile-posts-degradation.md) y [ADR-0002](./docs/adr/0002-keyless-gallery-and-geo-weather.md).
