# ADR-0014: `functions/` usa `npm` en lugar de `pnpm` para el despliegue en Cloud Build

- **Estado:** Aceptado
- **Fecha:** 2026-12-08

## Contexto

El monorepo principal utiliza `pnpm` (v12) y `functions/` vive fuera del workspace de `pnpm`. Al intentar desplegar las Cloud Functions (`sendContactEmail`, `checkMessageStatus`) con `firebase deploy --only functions`, Google Cloud Build detectaba `functions/pnpm-lock.yaml` y ejecutaba `pnpm install --frozen-lockfile`.

Las versiones recientes de `pnpm` en Cloud Build bloquean por defecto los scripts de compilación (`postinstall`) de `@firebase/util` y `protobufjs`, abortando el build con `ERR_PNPM_IGNORED_BUILDS`, e ignorando tanto `pnpm.onlyBuiltDependencies` en `functions/package.json` como `functions/.npmrc` y `functions/pnpm-workspace.yaml`.

## Decisión

`functions/` utiliza `npm` (sin `pnpm-lock.yaml`) para la instalación de dependencias en Cloud Build y en CI (`.github/workflows/deploy.yml`).

## Consecuencias

- `firebase deploy --only functions --project slinkterdev` compila y despliega correctamente en Cloud Build.
- El CI ejecuta `npm --prefix functions ci && node --test functions/test/*.test.js` (o `npm --prefix functions install` si no hay lockfile).
- El resto del monorepo (`apps/*`, `packages/*`) continúa usando `pnpm` sin cambios.
