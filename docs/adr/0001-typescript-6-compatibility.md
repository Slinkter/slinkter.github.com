# ADR-0001: Uso de TypeScript 6 (~6.0.3) por compatibilidad con `typescript-eslint`

## Contexto
El requisito del proyecto indica usar la última versión estable de TypeScript, o TypeScript 6 documentado en un ADR si TypeScript 7 presenta incompatibilidades con alguna herramienta del ecosistema.

Al consultar el registro npm el 2026-12-07:
- `typescript@latest` es `7.0.2`.
- `typescript-eslint@8.75.0` y `@typescript-eslint/parser@8.75.0` declaran `peerDependencies.typescript: ">=4.8.4 <6.1.0"`.
- La base de referencia `myprojectapi02` (v3.2.0) valida en producción y CI con `typescript@~6.0.3`, `eslint@10.16.0`, `vite@8.4.1` y `vitest@5.1.2`.

## Decisión
Fijar `typescript@~6.0.3` en todo el monorepo `slinkter.github.com` con `strict: true` y prohibición estricta de `any` mediante `@typescript-eslint/no-explicit-any`.

## Consecuencias
- **Positivas:** compatibilidad total con `eslint@10` + `typescript-eslint@8.75`, `vite@8.4` y `vitest@5.1`, cero warnings de peer dependencies y paridad con `myprojectapi02`.
- **Negativas:** se pospone la adopción de TypeScript 7 hasta que `typescript-eslint` publique soporte oficial para `typescript >= 7.0.0`.
