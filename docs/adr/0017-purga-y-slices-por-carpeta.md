# ADR-0017: Purga del repositorio y slices por carpeta

- **Estado:** Aceptado (aprobado por el propietario)
- **Fecha:** 2026-12-08
- **Complementa:** ADR-0002 (monorepo con FSD)

## Contexto
El repositorio guardaba imágenes, código y documentos sin uso. En las demos, `pages/` y `widgets/` no tenían una carpeta por slice.

## Decisión
1. Se borran `apps/portfolio/src/assets/_original-png/` y `_sin-uso/`.
2. Se borran el código, la dependencia, el script y los documentos de traspaso sin uso.
3. Cada slice de `pages/` y `widgets/` tiene su carpeta y su `index.ts` público.
4. Se comparte código en `packages/*` solo si lo usan dos o más apps. Primer caso: `useDebouncedValue` en `@portfolio/ui`.
5. Siguen protegidos `src/cv/`, `src/diplomado/` y `public/cv-luis-cueva.pdf` (en `apps/portfolio`), y `functions/`.

## Consecuencias
- **Positivas:** repositorio más pequeño y estructura igual en todas las apps.
- **Negativas:** el historial de git no se reescribe, así que el tamaño del clon no baja.
- **Pendiente:** otras duplicaciones están en [PENDIENTES.md](../plan/PENDIENTES.md).
