# AGENTS.md

Entrada única para agentes de IA. Comandos, arquitectura y límites: [CLAUDE.md](CLAUDE.md).

## Antes de cambiar algo
| Si tocas | Lee |
|---|---|
| Cualquier cosa | `docs/plan/PENDIENTES.md` (problemas conocidos) |
| `apps/portfolio/` | `apps/portfolio/CLAUDE.md`, `docs/specs/`, `docs/DESIGN_SYSTEM.md` |
| `apps/<app>/` | `apps/<app>/docs/specs/` y `adr/` |
| UI | `docs/DESIGN_SYSTEM.md` |
| Arquitectura | `docs/adr/` |

Flujo: `docs/ai/FLUJO_AI.md`.

## Trampas
- Un solo stack (ADR-0010) y un solo design system (ADR-0011): no reintroducir tokens `--ds-*`, `bg-canvas` ni `text-content`.
- `pnpm typecheck` y `pnpm test` **no cubren** `functions/`; usa `node --test functions/test/*.test.js`.
- `functions/` está fuera del workspace pnpm y tiene su propio lockfile.
- Un merge a `main` publica el sitio.

## Pide aprobación antes de
- push, merge, despliegue (Pages o Firebase)
- cambiar `functions/`, CSP o el workflow de CI
- añadir dependencias

## Nunca
- Conectar las 4 apps a un servidor o servicio de terceros (ADR-0009).
- Borrar `apps/portfolio/src/cv/`, `apps/portfolio/src/diplomado/`, `apps/portfolio/public/cv-luis-cueva.pdf`, `functions/`.
- Enviar correos reales en pruebas.
- Subir secretos.
- Inventar experiencia, métricas o logros en los textos del perfil.
