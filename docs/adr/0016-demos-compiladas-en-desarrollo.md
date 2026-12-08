# ADR-0016: La portada sirve en desarrollo las demos compiladas

- **Estado:** Aceptado
- **Fecha:** 2026-12-08
- **Complementa:** ADR-0010 (portada en `apps/portfolio`)

## Contexto
Cada demo es una app independiente. Con `pnpm dev`, los enlaces `/projects/<slug>/` devolvían la portada.

## Decisión
El plugin `apps/portfolio/vite.demos.ts` (solo en desarrollo) sirve el contenido de `dist/projects/`. No se levantan cinco servidores.

## Consecuencias
- **Positivas:** los enlaces funcionan con un solo comando.
- **Negativas:** requiere `pnpm build` previo y muestra la última compilación. Para editar una demo se usa `pnpm --filter @portfolio/<app> dev`.
- **Producción:** sin cambios.
