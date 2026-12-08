# ADR-0010: La portada se mueve a `apps/portfolio` (stack único del monorepo)

- **Estado:** Aceptado
- **Fecha:** 2026-12-08
- **Reemplaza:** ADR-0008 (la portada conserva sus tokens y su stack aparte)
- **Complementa:** ADR-0002 (monorepo y FSD), ADR-0003 (despliegue en `dist/`), ADR-0006 (publicación con Actions)

## Contexto
La portada raíz usa React 18, Tailwind 3, Vite 5, ESLint 9 y JavaScript con PropTypes. Las 4 apps y los paquetes usan React 19, Tailwind 4, Vite 8, ESLint 10 y TypeScript estricto. Esa doble pila duplica configuración, scripts (`build-all.mjs` compila la raíz aparte), plugins de servidor y documentación. ADR-0008 aplazó la migración; el propietario decidió unificar.

## Decisión
1. La portada vive en `apps/portfolio/` (`@portfolio/portfolio`) con el mismo stack que las apps: React 19, TypeScript 6 estricto, Tailwind 4, Vite 8, ESLint 10 con FSD.
2. Se sirve en `/` (`base: "/"`). Las demos siguen en `/projects/<slug>/`.
3. La raíz del workspace deja de ser un paquete con código de interfaz: se elimina `'.'` de `pnpm-workspace.yaml` y las dependencias de la portada.
4. `scripts/build-all.mjs` compila `apps/portfolio` a `dist/` y las demos a `dist/projects/<slug>/`.
5. `functions/` sigue fuera del workspace pnpm.

## Consecuencias
- **Positivas:** un solo stack, una sola configuración de lint, tipos y tests; la portada queda cubierta por Vitest, cobertura ≥ 80 % y CI.
- **Negativas:** migración de ~3k líneas; riesgo de regresión visual y de contratos e2e (ids, anclas, nombres accesibles).
- **Cómo volver atrás:** `git revert` del commit de migración restaura `src/` y la configuración raíz; ADR-0008 vuelve a aplicar.
