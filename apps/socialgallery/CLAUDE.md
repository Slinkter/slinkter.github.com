# CLAUDE.md — `@portfolio/socialgallery`

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

Guía operativa para mantener y evolucionar **SocialGallery** (`base: /projects/socialgallery/`).

## Arquitectura obligatoria (Feature-Sliced Design)

Fronteras verificadas automáticamente por `eslint.config.js` (`createFsdConfig({ enforceFsd: true })`):

```text
src/
├── main.tsx                                   # 1° "@portfolio/shared/zod", @portfolio/ui/styles, restoreSpaPath()
├── app/
│   └── App.tsx                                # QueryClientProvider, ErrorBoundary, BrowserRouter (basename=BASE_URL)
├── pages/
│   ├── DirectoryPage.tsx                      # "/" y "/person/:id" (alias "/people/:id")
│   ├── GalleryPage.tsx                        # "/gallery" (carrusel Picsum + galería TheCatAPI)
│   ├── FavoritesPage.tsx                      # "/favorites" (gestión local de favoritos)
│   └── NotFoundPage.tsx                       # "*" (404 accesible)
├── widgets/
│   ├── SocialGalleryLayout.tsx                # AppShell + WeatherWidget del visitante + nav con contador de favoritos
│   ├── PeopleDirectoryWidget.tsx              # Directorio buscable O(1) + perfil + clima/hora + posts paralelos resilientes
│   ├── PhotoCarouselWidget.tsx                # Carrusel accesible por teclado en Tailwind v4 puro (sin Material Tailwind)
│   ├── CatGalleryWidget.tsx                   # Galería keyless TheCatAPI + favoritos + respaldo ante rate-limit
│   └── index.ts
├── features/
│   ├── directory-search/                      # Filtro instantáneo por name/username/email + índice O(1) Map<id/username>
│   ├── gallery-favorites/                     # Store Zustand v5 persistido en localStorage ("socialgallery-favs-v1")
│   └── person-location-weather/               # PersonLocationWeatherBadge usando useLocationWeather (@portfolio/weather)
├── entities/
│   ├── person/                                # Esquemas Zod v4, sanitizeGeoCoordinates, resolvePersonLocation, personRepository
│   └── photo/                                 # Esquemas Zod v4 Picsum & TheCatAPI, mappers, FALLBACK_CAT_IMAGES, galleryRepository
├── shared/
│   ├── config/api.ts                          # URLs base, clave de storage y tiempos de caché
│   ├── lib/queryClient.ts                     # Fábrica QueryClient TanStack Query v5
│   ├── lib/formatLocalTime.ts                 # Formateador seguro de hora local Intl.DateTimeFormat("es-PE")
│   └── index.ts
└── test/
    ├── handlers.ts                            # Handlers MSW (JSONPlaceholder, Picsum, TheCatAPI, Open-Meteo)
    └── setup.ts                               # Servidor MSW + @portfolio/shared/zod + cleanup
```

## Reglas estrictas de desarrollo

- **FSD estricto:** nunca importar capas superiores ni hacer deep imports (`@/entities/*/*`, `@/features/*/*`, `@/widgets/*/*`).
- **Aislamiento entre apps:** jamás importar archivos de otra app del monorepo; reutilizar solo `@portfolio/shared`, `@portfolio/ui` y `@portfolio/weather`.
- **TypeScript 6 estricto:** cero `any`, manejo explícito de `noUncheckedIndexedAccess` y contratos validados en borde con **Zod v4** (`jitless` inicializado en `src/main.tsx` y `src/test/setup.ts`).
- **Design System Tailwind v4:** usar exclusivamente tokens semánticos (`bg-surface-base`, `bg-surface-elevated`, `text-content-main`, `text-content-muted`, `border-separator`, `bg-brand-primary`, `text-brand-on`, etc.; ver `packages/ui/src/styles/tokens.css`). Tipografía Plus Jakarta Sans, que llega con `@portfolio/ui/styles`. Cero clases de paleta fija (`bg-blue-500`) y cero Material Tailwind.
- **Cambios de ruta:** `SocialGalleryLayout` llama a `usePageFocus(pathname, "SocialGallery")` de `@portfolio/ui` (título y foco por ruta).
- **Seguridad y privacidad:**
  - TheCatAPI opera 100% **sin API key** (nunca enviar `x-api-key`).
  - Todas las URLs externas de perfil/galería se validan con `isSafeHttpUrl` de `@portfolio/shared`.
  - Coordenadas `geo` se sanean con `sanitizeGeoCoordinates` (`entities/person`) y `sanitizeCoordinates` de `@portfolio/weather` antes de consultar Open-Meteo.
- **Resiliencia:**
  - Perfil y publicaciones se cargan en paralelo; si fallan los posts, el perfil permanece íntegro y ofrece **"Reintentar publicaciones"**.
  - Si falla Open-Meteo para una persona, el perfil no se bloquea y ofrece reintento inline.
  - Si TheCatAPI devuelve HTTP 429, `galleryRepository.getCatImages` entrega respaldo local (`FALLBACK_CAT_IMAGES`) con aviso no bloqueante.

## Comandos de verificación

```bash
pnpm --filter @portfolio/socialgallery lint
pnpm --filter @portfolio/socialgallery typecheck
pnpm --filter @portfolio/socialgallery test:coverage
pnpm --filter @portfolio/socialgallery build
```

## Referencias de diseño

- [PLAN.md](./docs/plan/PLAN.md)
- [ADR-0001](./docs/adr/0001-parallel-profile-posts-degradation.md)
- [ADR-0002](./docs/adr/0002-keyless-gallery-and-geo-weather.md)
- [Specs](./docs/specs/)
