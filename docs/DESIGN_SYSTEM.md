# Design System

## Situación actual: dos sistemas

| | Apps | Portada |
|---|---|---|
| Tokens | `packages/ui/src/styles/tokens.css` (`--ds-*`) | `src/index.css` + `tailwind.config.cjs` |
| Tailwind | v4 | v3 |
| Tipografía | Inter + Space Grotesk (local) | Plus Jakarta Sans (Google Fonts) |
| Componentes | `@portfolio/ui` (TS) | `src/components/ui` (JS) |
| Contraste | Verificado por test | Color de marca corregido, sin test |

El sistema de referencia es `@portfolio/ui`. La portada conserva su identidad (ver [ADR-0008](adr/0008-dos-capas-de-design-system.md)).

## `@portfolio/ui`

### Tokens de color (usar la clase, nunca el valor)
| Uso | Clases |
|---|---|
| Fondos | `bg-canvas`, `bg-surface`, `bg-surface-elevated` |
| Texto | `text-content`, `text-content-muted`, `text-accent`, `text-danger-content` |
| Bordes | `border-line`, `border-line-control`, `border-line-danger` |
| Acciones | `primary`, `secondary`, `danger`, `accent-solid`, cada uno con su `on-*` |
| Estados | `success`, `warning`, `disabled`, `skeleton`, `focus` |

### Forma y tipografía
`rounded-control` (0.75rem), `rounded-card` (1.25rem), `font-sans`, `font-display` (h1–h3), `text-display` (fluido).

### Componentes
| Componente | Notas |
|---|---|
| `Button` | `primary` · `secondary` · `ghost` · `danger`; `sm` · `md` · `lg`; `type="button"` por defecto |
| `Input` | `label`, `error`, `hint`; requiere `id` para enlazar los mensajes |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` | Contenedor |
| `Badge` | Etiqueta con `tone` |
| `StateBoundary`, `EmptyState`, `ErrorState`, `Skeleton`, `Spinner` | Estados de datos |
| `ErrorBoundary`, `AppShell`, `SkipLink`, `ThemeToggleButton`, `useTheme` | Estructura y tema |

## Tokens de la portada
`brand-primary` (texto y fondos), `brand-on` (texto sobre la marca), `brand-glow` (solo decorativo), `surface-{base,elevated,section,footer}`, `content-{main,muted}`, `separator`.

Deuda: colores fijos (`gray-*`, `red-*`, `blue-*`) en `Contact.jsx`, `MessageTracker.jsx`, `ErrorBoundary.jsx` y degradado del `Hero`.

## Reglas
1. Solo tokens semánticos; si falta uno, se añade al sistema.
2. Contraste mínimo: 4.5:1 texto, 3:1 controles e indicadores.
3. Todo control es operable con teclado y tiene foco visible.
4. Objetivo táctil de 44 px como estándar del proyecto.
5. Respetar `prefers-reduced-motion`.
6. Cada vista con datos define carga, vacío y error.
7. Mobile first.

## Falta
- Catálogo visual de componentes.
- Escala de espaciado, elevación y movimiento documentada.
- Más pruebas en `packages/ui` (58 % hoy).
