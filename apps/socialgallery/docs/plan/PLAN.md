# Plan de Trabajo — `apps/socialgallery`

> **Documento histórico:** el plan está terminado y no se actualiza. Los nombres de archivos, claves y servicios pueden no coincidir con el código actual; para eso consulta el `README.md` y el `CLAUDE.md` de la app. Desde el ADR-0009 las demos no usan la red.

Plan detallado por fases (A–E) para construir **SocialGallery** (`base: /projects/socialgallery/`) siguiendo FSD estricto (`app -> pages -> widgets -> features -> entities -> shared`), TypeScript 6 estricto (cero `any`), Tailwind CSS v4 con tokens semánticos de `@portfolio/ui` y cobertura >= 80% en `entities/` y `features/`.

## Fase A — Base del paquete y configuración
- [x] Inicializar `apps/socialgallery/package.json` con dependencias del workspace (`@portfolio/shared`, `@portfolio/ui`, `@portfolio/weather`) y stack estándar (`react`, `react-router`, `@tanstack/react-query`, `zustand`, `zod`, `lucide-react`)
- [x] Configurar `tsconfig.json` / `tsconfig.app.json` extendiendo `tsconfig.base.json` con TypeScript 6 estricto y alias `@/*`
- [x] Configurar `vite.config.ts` con `base: "/projects/socialgallery/"`, plugin React, Tailwind CSS v4 y configuración de Vitest + cobertura (`@vitest/coverage-v8`)
- [x] Configurar `index.html` (fuentes Fontsource, metadatos SEO en español, `lang="es"`) y punto de entrada `src/main.tsx` con `restoreSpaPath()` de `@portfolio/shared` y configuración Zod `jitless`
- [x] Verificar que ESLint 10 aplica las fronteras FSD (`no-restricted-imports`, `--max-warnings 0`) y cero imports de `apps/*` hermanos o Material Tailwind

## Fase B — Capa `entities/` y capa `shared/` local
- [x] Implementar utilidades locales en `src/shared/` (claves de almacenamiento, constantes de endpoints, cliente TanStack Query, formateador seguro de hora local `Intl.DateTimeFormat`)
- [x] Implementar `entities/person`: esquemas Zod v4 (`PersonSchema`, `GeoSchema`, `PersonPostSchema`), `sanitizeGeoCoordinates(lat, lng)`, `resolvePersonLocation(person)` con mapeo de ciudades reales y `sanitizeCoordinates`, `personRepository` (`getUsers`, `getUserById`, `getUserPosts`) y tests unitarios + MSW
- [x] Implementar `entities/photo`: esquemas Zod v4 (`PicsumRawPhotoSchema`, `CatImageRawSchema`, `FavoriteItemSchema`), URLs optimizadas (`/id/:id/960/540`, `/id/:id/160/90`), `galleryRepository` (`getCarouselPhotos`, `getCatImages` keyless con fallback limpio ante rate-limit) y tests unitarios + MSW

## Fase C — Capa `features/` (lógica de negocio y UI interactiva)
- [x] Implementar `features/directory-search`: índice O(1) memoizado (`Map<number, Person>` y `Map<string, Person>`), `resolvePersonFromIndex`, filtrado instantáneo por nombre/email/username y tests unitarios
- [x] Implementar `features/gallery-favorites`: store Zustand v5 (`useFavoritesStore`) con persistencia `readStorage`/`writeStorage` (`socialgallery-favs-v1`) validada por Zod, tolerancia a corrupción y tests unitarios
- [x] Implementar `features/person-location-weather`: componente `PersonLocationWeatherBadge` integrado con `useLocationWeather` de `@portfolio/weather` (clima en vivo + hora local con reloj cada 60 s + fallback seguro fuera de rango/error sin bloquear el perfil) y tests con MSW
- [x] Verificar cobertura >= 80% en `src/entities/**` y `src/features/**`

## Fase D — Capa `widgets/`, `pages/`, `app/` y accesibilidad
- [x] Implementar `widgets/SocialGalleryLayout` integrando `AppShell`, `<WeatherWidget />` de `@portfolio/weather` (fallback Lima + geolocalización bajo demanda) y navegación `/`, `/gallery`, `/favorites` con contador de favoritos
- [x] Implementar `widgets/PeopleDirectoryWidget` combinando directorio buscable O(1), ficha de perfil con `PersonLocationWeatherBadge` y carga paralela de publicaciones con degradación elegante
- [x] Implementar `widgets/PhotoCarouselWidget` en Tailwind v4 puro con navegación por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`), miniaturas, fallback de imagen rota y botón de favoritos
- [x] Implementar `widgets/CatGalleryWidget` con tarjetas compuestas, badge de modo demo local sin API key, toggle de favoritos, botón "Cargar nuevos gatos" y respaldo ante rate-limit
- [x] Implementar `pages/DirectoryPage` (`/` y `/person/:id`), `pages/GalleryPage` (`/gallery`), `pages/FavoritesPage` (`/favorites`) y `pages/NotFoundPage` (`*`)
- [x] Configurar `src/app/App.tsx` (`QueryClientProvider`, `ErrorBoundary`, `BrowserRouter` con `basename={import.meta.env.BASE_URL}`)
- [x] Realizar revisión WCAG 2.2 AA en modo claro/oscuro (contraste >= 4.5:1 con tokens de `@portfolio/ui`, navegación por teclado completa, regiones `aria-live`, ausencia de CLS)

## Fase E — Verificación integral y documentación final
- [x] Ejecutar `pnpm --filter @portfolio/socialgallery lint` (0 errores, 0 warnings)
- [x] Ejecutar `pnpm --filter @portfolio/socialgallery typecheck`
- [x] Ejecutar `pnpm --filter @portfolio/socialgallery test:coverage` (reporte de cobertura >= 80%)
- [x] Ejecutar `pnpm --filter @portfolio/socialgallery build` y comprobar `dist/`
- [x] Redactar `apps/socialgallery/CLAUDE.md` y `apps/socialgallery/README.md` y actualizar `apps/socialgallery/docs/plan/PLAN.md`
