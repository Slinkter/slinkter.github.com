# ADR-0008: La portada conserva sus tokens; `@portfolio/ui` es la referencia

- **Estado:** Reemplazado por ADR-0010
- **Fecha:** 2026-12-07

## Contexto
La portada (Tailwind 3, JS) y las apps (Tailwind 4, TS) tienen tokens y componentes distintos. `CLAUDE.md` pide conservar el diseño original de la portada.

## Decisión
- Código nuevo en apps y paquetes usa `@portfolio/ui`.
- La portada no se migra ahora; solo se corrigen contraste, foco y colores fijos.
- Se reconsidera si la portada se rediseña o pasa a React 19.

## Consecuencias
- **Positivas:** sin riesgo de romper la portada.
- **Negativas:** se mantienen dos conjuntos de tokens y componentes.
