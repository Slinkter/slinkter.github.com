# Inventario de la purga (Fase 1)

Fecha: 2026-12-08. Rama `chore/purga`. No se ha borrado nada.

Línea base: 464 archivos, 20,5 MB versionados, 20 742 líneas TS/JS sin pruebas, build 4,2 MB.

## A. Borrado seguro
| Qué | Evidencia |
|---|---|
| `scripts/rename-alias-tokens.py` | Migración ya aplicada; nadie lo llama |
| `apps/pokeverse/src/pages/index.ts` | Nadie lo importa |
| `@portfolio/ui` en `packages/weather/package.json` | El paquete no lo importa |
| `orderListSchema`, `ValidatedCheckoutForm`, `CharacterListResponseDto`, `PokemonListResponseDto`, `PokemonTypeResponseDto`, `FavoriteRecipe` | Solo aparecen en su definición y su `index.ts` |
| `export default App` en `apps/devbites/src/app/App.tsx` | Se importa con nombre (según el agente) |

## B. Requiere tu permiso (protegido)
| Qué | Peso | Nota |
|---|---|---|
| `apps/portfolio/src/assets/_sin-uso/` | 6,3 MB | Sin referencias en el código |
| `apps/portfolio/src/assets/_original-png/` | 5,6 MB | Originales de los `.webp` que sí se usan |
| `apps/portfolio/src/diplomado/` (PDF) | 5 MB | Sin referencias; documento tuyo en un repo público |

Se conservan: `src/cv/` (lo usa el Hero) y `public/cv-luis-cueva.pdf` (puede haber enlaces externos).
Borrar archivos no reduce el historial de git.

## C. Documentos de traspaso
`docs/handoff/ANTIGRAVITY.md` y `REPORTE.md`: ya cumplieron su función. Propuesta: borrar.

## D. Refactor (Fase 3)
- `pages/` y `widgets/` sin carpetas por slice en las 4 demos (unos 37 archivos).
- 3 imports profundos a `@/shared/config/*` en la portada.
- Unir `useDebouncedValue`, `NotFoundPage` y la política de reintentos.
- Declarar `tailwindcss` en `packages/ui`.

## E. JSDoc (Fase 4)
Faltan 179 de 522 exportaciones y 6 en `functions/`.

## F. Documentación (Fase 5)
- `README.md` dice que el backend no está desplegado y cita `firestore.rules`.
- Specs de las demos con carpetas, claves y APIs que no existen.
- `docs/ai/FLUJO_AI.md` dice que la portada no tiene pruebas.
- `docs/AUDITORIA.md` desfasado.
- `apps/devbites/CLAUDE.md` contiene una ruta de tu equipo.
- ADR-0009 promete una prueba e2e de «sin red» que no encontró el agente en las demos.
