# AGENTS.md

Entrada única para agentes de IA. Comandos, arquitectura y límites: [CLAUDE.md](CLAUDE.md).

## Antes de cambiar algo
| Si tocas | Lee |
|---|---|
| Cualquier cosa | `docs/AUDITORIA.md` (problemas conocidos) |
| `src/` | `docs/specs/`, `docs/DESIGN_SYSTEM.md` |
| `apps/<app>/` | `apps/<app>/docs/specs/` y `adr/` |
| UI | `docs/DESIGN_SYSTEM.md` |
| Arquitectura | `docs/adr/` |

Flujo: `docs/ai/FLUJO_AI.md`.

## Trampas
- Dos stacks: portada React 18 + Tailwind 3 (JS); apps React 19 + Tailwind 4 (TS). No mezclar.
- `pnpm typecheck` y las pruebas unitarias **no cubren** `src/` ni `functions/`.
- `functions/` está fuera del workspace pnpm y tiene su propio lockfile.
- Un merge a `main` publica el sitio.

## Pide aprobación antes de
- push, merge, despliegue (Pages o Firebase)
- cambiar `functions/`, CSP o el workflow de CI
- añadir dependencias

## Nunca
- Conectar las 4 apps a un servidor o servicio de terceros (ADR-0009).
- Borrar `src/cv/`, `src/diplomado/`, `public/cv-luis-cueva.pdf`, `functions/`.
- Enviar correos reales en pruebas.
- Subir secretos.
- Inventar experiencia, métricas o logros en los textos del perfil.
