# Design System

Un único design system para todo el monorepo (ADR-0011, ADR-0012). Vive en `packages/ui` (`@portfolio/ui`) y lo usan la portada (`apps/portfolio`) y las 4 demos (`apps/devbites`, `apps/pokeverse`, `apps/nexshop`, `apps/socialgallery`).

- Tokens y estilos base: `packages/ui/src/styles/` (`tokens.css`, `base.css`, `index.css`).
- Componentes y hooks: `packages/ui/src/components/`, `packages/ui/src/hooks/`.
- Exportaciones públicas: `packages/ui/src/index.ts`.
- Stack: Tailwind CSS v4 (`@tailwindcss/vite`), React 19, TypeScript estricto.

## 1. Tokens de color

Los tokens de la portada se definen como tripletas RGB (`R G B`) y se consumen como `rgb(var(--x))`. Los tokens de estado van en hex. Ambos temas están en `tokens.css`: claro en `:root`, oscuro en `:root.dark` (lo alterna `useTheme` añadiendo la clase `dark` a `<html>`).

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--brand-primary` | `0 98 125` | `0 225 255` | Acciones, enlaces, foco |
| `--brand-glow` | `0 210 255` | `0 225 255` | Solo decorativo |
| `--on-brand` | `255 255 255` | `8 10 22` | Texto sobre la marca |
| `--surface-base` | `247 249 252` | `8 10 22` | Fondo de página |
| `--surface-elevated` | `255 255 255` | `14 22 46` | Tarjetas, controles |
| `--surface-section` | `237 243 251` | `11 16 34` | Secciones alternas, esqueletos |
| `--surface-footer` | `220 228 240` | `5 8 16` | Pie |
| `--text-main` | `10 20 40` | `225 235 255` | Texto principal |
| `--text-muted` | `80 100 135` | `130 158 204` | Texto secundario, bordes de input |
| `--border-subtle` | `210 221 238` | `22 38 75` | Separadores y bordes |
| `--gradient-from` | `37 99 235` | `96 165 250` | Degradado de titular |
| `--gradient-to` | `147 51 234` | `192 132 252` | Degradado de titular |
| `--dot-color` / `--dot-opacity` | `0 0 0` / `0.25` | `0 140 180` / `0.22` | Patrón de puntos del fondo |
| `--status-danger` | `#c10007` | `#c10007` | Error (fondo) |
| `--status-danger-hover` | `#9f0712` | `#9f0712` | Error (hover) |
| `--status-danger-content` | `#9f0712` | `#ffa2a2` | Texto de error |
| `--status-danger-line` | `#c10007` | `#ff6467` | Borde de error |
| `--status-on-danger` | `#ffffff` | `#ffffff` | Texto sobre error |
| `--status-success` | `#047857` | `#10b981` | Éxito |
| `--status-on-success` | `#ffffff` | `#022c22` | Texto sobre éxito |
| `--status-warning` | `#b45309` | `#f59e0b` | Aviso |
| `--status-on-warning` | `#ffffff` | `#0f172b` | Texto sobre aviso |

## 2. Utilidades Tailwind

`tokens.css` expone los tokens con `@theme`. Se usan como clases, nunca como valores:

| Grupo | Clases |
|---|---|
| Marca | `bg-brand-primary`, `text-brand-primary`, `bg-brand-glow`, `text-brand-on` |
| Degradado | `from-gradient-from`, `to-gradient-to` (y clase `.text-gradient-brand`) |
| Superficies | `bg-surface-base`, `bg-surface-elevated`, `bg-surface-section`, `bg-surface-footer` |
| Texto | `text-content-main`, `text-content-muted` |
| Bordes | `border-separator`, `border-content-muted` (borde de input), `border-line-danger` |
| Estados | `bg-danger`, `bg-danger-hover`, `text-danger-content`, `text-on-danger`, `bg-success`, `text-on-success`, `bg-warning`, `text-on-warning` |
| Forma | `rounded-control` (0.75rem), `rounded-card` (1.25rem) |
| Tipografía | `font-sans`, `font-display`, `text-display` (fluido: `clamp(2rem, 1.3rem + 3vw, 3.75rem)`) |

Los modificadores de opacidad funcionan con los tokens RGB (p. ej. `bg-brand-primary/30`).

Variante `dark`: `@custom-variant dark (&:where(.dark, .dark *))` en `index.css`.

Clases utilitarias de `base.css` (capa `components`): `.skeleton` (carga con brillo), `.text-gradient-brand` (titular con degradado), `.hero-glow` (resplandor del hero).

## 3. Tipografía

- Familia única: **Plus Jakarta Sans Variable**, auto-alojada con `@fontsource-variable/plus-jakarta-sans` (importada en `index.css`). No hay CDN de fuentes.
- `font-sans` para el cuerpo; `font-display` (misma familia) para `h1`–`h3`, que `base.css` asigna automáticamente.
- `text-display` para titulares de portada; el resto usa la escala de Tailwind.
- El `body` activa `kern`, `liga` y `calt`, y `-webkit-font-smoothing: antialiased`.

## 4. Componentes exportados

Todos se importan desde `@portfolio/ui`.

| Componente | Para qué sirve |
|---|---|
| `Button` | Acción. Variantes `primary`, `secondary`, `neutral`, `ghost`, `danger`; tamaños `sm` (36 px), `md` (44 px), `lg` (48 px). `as="a"` renderiza enlace. `type="button"` por defecto. `isLoading` muestra "Procesando..." con `role="status"`. |
| `Input`, `TextArea` | Campo con `label`, `error` y `hint`. `aria-invalid` y `aria-describedby` se enlazan con `id`; el error tiene `role="alert"`. |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` | Contenedor con borde y sombra suave. |
| `Badge` | Etiqueta con `tone`: `neutral`, `accent`, `success`, `warning`, `danger`. |
| `Section` | Sección con ancla (`id`) y título `h2` subrayado. |
| `Skeleton`, `Spinner` | Estados de carga. |
| `EmptyState`, `ErrorState` | Estados vacío y de error (`ErrorState` admite `onRetry`). |
| `StateBoundary` | Resuelve carga → error → vacío → contenido. |
| `AppShell` | Cabecera sticky, navegación `aria-label="Navegación principal"`, slot de clima, `main#main-content` y pie. |
| `SkipLink` | Enlace "Saltar al contenido principal" (visible solo con foco). Lo incluye `AppShell`. |
| `ThemeToggleButton` | Alterna claro/oscuro. |
| `Reveal` | Entrada al hacer scroll (ver §5). |
| `ErrorBoundary` | Captura errores de render y muestra `ErrorState` con "Recuperar vista". |
| `useTheme` | Modo claro/oscuro; guarda en `localStorage` (`slinkter-portfolio-theme`, con respaldo de la clave antigua `theme`). Sin preferencia guardada sigue `prefers-color-scheme`. |
| `usePageFocus` | En cambios de ruta de SPA actualiza `document.title` y mueve el foco al `h1` (WCAG 2.4.2 y 2.4.3). |
| Iconos de marca | Ver §6. |

## 5. Movimiento

- **Animaciones CSS**, sin librerías de animación. `Reveal` usa `IntersectionObserver` con `rootMargin: "0px 0px -80px 0px"`: el contenido empieza con `opacity-0` y `translate-y-6`, y pasa a visible con `transition-all duration-700 ease-out`. Props: `as`, `delay` (ms, para escalonar), `className`. Sin `IntersectionObserver` se muestra desde el inicio.
- **Animaciones de carga**: `animate-spin` y `animate-pulse` (de Tailwind) y el `@keyframes shimmer` de `.skeleton`.
- **Reducción de movimiento** (`prefers-reduced-motion: reduce`):
  - `base.css` reduce a `0.01ms` las animaciones y transiciones de toda la página, e impone `scroll-behavior: auto`.
  - `Reveal` y el escalado de `Button` (`motion-safe:hover:scale-105`, `motion-safe:active:scale-95`) usan prefijo `motion-safe:`, así que sin movimiento el contenido aparece sin transición.
- No hay tokens `--animate-*` en `@theme` (ADR-0012 los proponía; hoy no existen).

## 6. Iconos

- **Iconos de interfaz:** `lucide-react`. Se usan, por ejemplo, `ArrowLeft`, `Moon`, `Sun`, `AlertTriangle`, `Inbox`, `Loader2`, `RefreshCw`.
- **Iconos de marca:** SVG inline en `packages/ui/src/icons/brands.tsx`, exportados con `export *`. Lucide no incluye marcas. Hay 18: `ReactIcon`, `NodeIcon`, `TypeScriptIcon`, `JavaScriptIcon`, `Html5Icon`, `Css3Icon`, `TailwindIcon`, `ChakraIcon`, `AndroidIcon`, `JavaIcon`, `PythonIcon`, `FirebaseIcon`, `FigmaIcon`, `GitIcon`, `GithubIcon`, `XIcon`, `OpenAIIcon`, `LinkedInIcon`.
- Trazados de Simple Icons (CC0), salvo indicación. Heredan color con `currentColor`, son `aria-hidden` y `focusable="false"`.
- **`LinkedInIcon` no es el logo oficial.** Es un distintivo propio con la "in" sobre un cuadrado. El color de los recortes se controla con `--linkedin-cut` (por defecto `#fff`). Si se dispone del SVG oficial, se sustituye.
- Solo se incluyen los iconos que usa el sitio: añadir uno nuevo exige añadir su trazado.

## 7. Accesibilidad: WCAG 2.2 AA

Requisitos del sistema:

| Criterio | Cómo lo cumple el sistema |
|---|---|
| Contraste de texto (1.4.3) | ≥ 4.5:1 en ambos temas (ver verificación). |
| Contraste de no texto (1.4.11) | ≥ 3:1 para bordes de controles e indicadores. |
| Foco visible (2.4.7) | `:focus-visible` con contorno de 2 px en `brand-primary`; los botones añaden un anillo. |
| Foco no oculto (2.4.11) | `scroll-padding-top` y `scroll-margin-top` de 5 rem para la cabecera sticky. |
| Tamaño de objetivo (2.5.8) | Mínimo 24 px. Estándar del proyecto: 44 px (`min-h-11`) en `md` e inputs. |
| Saltar bloques (2.4.1) | `SkipLink` hacia `#main-content`. |
| Títulos y foco en navegación (2.4.2, 2.4.3) | `usePageFocus`. |
| Nombres, roles y estados (4.1.2, 4.1.3) | `aria-invalid`, `aria-describedby`, `role="alert"`, `role="status"`, `aria-busy`, `aria-pressed`. |
| Movimiento (2.3.3) | Reducción global en `base.css` y prefijos `motion-safe:` (§5). |
| Estados de datos | Cada vista con datos define carga, vacío y error (`StateBoundary`, `Skeleton`, `EmptyState`, `ErrorState`). |

## 8. Cómo se verifica

| Comprobación | Archivo | Qué comprueba |
|---|---|---|
| Contraste | `packages/ui/src/ui.test.tsx` | Lee `tokens.css`, parsea `:root` y `:root.dark`, calcula el ratio WCAG y exige ≥ 4.5:1 en 14 pares (texto sobre superficies, `on-brand` sobre marca, estados) en ambos temas. |
| Primitivos | `packages/ui/src/ui.test.tsx` | Nombres accesibles y estados de los componentes interactivos. |
| `Reveal` y `Section` | `packages/ui/src/components.test.tsx` | Oculto al inicio, visible al entrar en pantalla y visible sin `IntersectionObserver`. |
| Foco en cambio de ruta | `packages/ui/src/hooks/usePageFocus.test.tsx` | Título y foco en `h1`. |
| Axe (WCAG 2.0/2.1/2.2 A y AA) | `e2e/a11y.spec.ts` | Páginas `/`, `/projects/devbites/`, `/projects/pokeverse/`, `/projects/nexshop/`, `/projects/socialgallery/`, en claro y oscuro, con `reducedMotion: "reduce"`. Falla con violaciones de impacto `serious` o `critical`. |

Comandos: `pnpm test` (Vitest) y `pnpm test:e2e` (Playwright).

## 9. Reglas de uso

1. Solo tokens semánticos y clases de `@theme`. Si falta un token, se añade a `tokens.css` con su par de contraste en ambos temas, no se usa un color fijo.
2. Todo control es operable con teclado y tiene foco visible.
3. Respetar `prefers-reduced-motion` en cualquier animación nueva.
4. Los iconos de marca son SVG de `brands.tsx`, no de librerías externas.
5. Las apps no importan componentes de otras apps; solo de `@portfolio/*`.
6. Las apps demo no hacen peticiones de red ni cargan imágenes externas (ADR-0009).

## 10. Límites conocidos

- La capa de alias de migración descrita en ADR-0011 (`canvas → surface-base`, `primary → brand-primary`) no existe en `tokens.css`.
- `--border-subtle` no tiene prueba de 3:1. Los inputs usan `content-muted` como borde, que sí cumple.
- `ThemeToggleButton` combina un `aria-label` que cambia con `aria-pressed`. Conviene revisar esa combinación con lectores de pantalla.
- Axe solo bloquea violaciones `serious` y `critical`.
