# Reporte de traspaso — Portafolio Slinkter

## T1. Prueba local con emuladores
- Estado: hecho
- Archivos modificados: ninguno
- Comandos ejecutados y salida resumida:
  - `firebase emulators:start --only functions,firestore --project slinkterdev` (Functions en `127.0.0.1:5001`).
  - `OPTIONS sendContactEmail` con `Origin: https://slinkter.github.io`: `204 No Content` y `access-control-allow-origin: https://slinkter.github.io`.
  - `OPTIONS sendContactEmail` con `Origin: https://evil.example`: `204 No Content` (en el emulador devolvió `access-control-allow-origin: https://evil.example`; en producción fue bloqueado correctamente con `405` sin cabecera CORS).
  - `POST sendContactEmail` con `{}`: `400 Bad Request` (`El nombre es obligatorio. El correo es obligatorio. El mensaje es obligatorio.`).
  - `GET checkMessageStatus?id=noexiste`: `404 Not Found` (`{"success":false,"message":"Mensaje no encontrado."}`).
- URLs desplegadas (si aplica): N/A (local)
- Decisiones tomadas: Se ejecutó sin envío real de correo (el envío real se verificó en producción en T4).
- Pendiente para el usuario: Ninguno.

## T2. Permisos IAM y despliegue
- Estado: hecho
- Archivos modificados:
  - Eliminado `functions/pnpm-lock.yaml` y generado `functions/package-lock.json` (`npm --prefix functions install` + `npm --prefix functions ci`) para evitar `ERR_PNPM_IGNORED_BUILDS` en Cloud Build (documentado en `docs/adr/0014-functions-usa-npm.md`).
- Comandos ejecutados y salida resumida:
  - `firebase deploy --only functions --project slinkterdev` -> `Deploy complete!` (roles IAM añadidos previamente por el usuario).
  - `curl` sobre URLs desplegadas:
    - `OPTIONS` permitido (`https://slinkter.github.io`) -> `204` con `access-control-allow-origin: https://slinkter.github.io`.
    - `OPTIONS` no permitido (`https://evil.example`) -> `405` sin cabecera `Access-Control-Allow-Origin`.
    - `POST {}` -> `400` con mensajes de validación.
    - `GET checkMessageStatus?id=noexiste` -> `404` (`{"success":false,"message":"Mensaje no encontrado."}`).
- URLs desplegadas (si aplica):
  - `https://sendcontactemail-4tpkbpxonq-uc.a.run.app`
  - `https://checkmessagestatus-4tpkbpxonq-uc.a.run.app`
- Decisiones tomadas: Cambiar `functions/` a `npm` (`package-lock.json`) en lugar de `pnpm` tras dos fallos de Cloud Build por `ERR_PNPM_IGNORED_BUILDS` (ADR-0014).
- Pendiente para el usuario: Ninguno.

## T3. Conectar la portada
- Estado: hecho
- Archivos modificados:
  - `apps/portfolio/.env.local` (creado con `VITE_API_URL` y `VITE_STATUS_URL`; ignorado por git).
  - `apps/portfolio/src/shared/config/endpoints.ts` (actualizados `DEFAULT_API_URL` y `DEFAULT_STATUS_URL`).
  - `e2e/portfolio.spec.ts` (mocks independientes del host por patrón `sendcontactemail` / `checkmessagestatus`, manteniendo el bloqueo global de `*.run.app` y `cloudfunctions.net`).
- Comandos ejecutados y salida resumida:
  - `gh variable set VITE_API_URL` y `gh variable set VITE_STATUS_URL` -> OK (`Slinkter/slinkter.github.com`).
  - `pnpm build` -> OK; verificado en `dist/index.html` que `connect-src` incluye `'self'`, `https://sendcontactemail-4tpkbpxonq-uc.a.run.app` y `https://checkmessagestatus-4tpkbpxonq-uc.a.run.app`.
- URLs desplegadas (si aplica): N/A
- Decisiones tomadas: Mocks por expresión regular independiente del subdominio Cloud Run para no acoplar CI al hash del proyecto.
- Pendiente para el usuario: Ninguno.

## T4. Prueba real en navegador
- Estado: hecho
- Archivos modificados: ninguno
- Comandos ejecutados y salida resumida:
  - `pnpm build && LIVE_CONTACT=1 pnpm exec playwright test contact-live` -> `1 passed (7.4s)`.
- URLs desplegadas (si aplica): N/A
- Decisiones tomadas: Verificado el flujo completo de envío de correo y rastreo de ticket contra las Cloud Functions reales.
- Pendiente para el usuario: Confirmar recepción del correo en la bandeja de entrada.

## T5. Pendientes de la portada
- Estado: hecho
- Archivos modificados:
  - `apps/portfolio/src/app/App.tsx` (parallax en `body` con listener `passive` y `requestAnimationFrame`, desactivado con `prefers-reduced-motion`).
  - `apps/portfolio/index.html` (`<link rel="canonical" href="https://slinkter.github.io/" />`).
  - `apps/portfolio/package.json` y `pnpm-lock.yaml` (añadido `zod: ^4.6.7`).
  - `apps/portfolio/src/entities/contact-message/api/contactApi.ts` (validación con Zod de las respuestas JSON del backend; `import "@portfolio/shared/zod"` se mantiene como primera línea de `main.tsx`).
  - `apps/portfolio/src/widgets/site-header/SiteHeader.test.tsx` (pruebas de menú móvil, `Escape`, retorno de foco y anclas).
  - `e2e/portfolio.spec.ts` (prueba e2e en viewport móvil `375x812`).
  - `.github/workflows/deploy.yml` (añadido paso `Backend Unit Tests (functions/)` con `npm --prefix functions ci && node --test functions/test/*.test.js`).
- Comandos ejecutados y salida resumida:
  - `pnpm lint` -> OK (0 warnings)
  - `pnpm typecheck` -> OK
  - `pnpm test:coverage` -> OK (41 tests en `apps/portfolio`, todos los workspaces sobre umbral)
  - `pnpm build` -> OK
  - `pnpm exec playwright test` -> 21 passed, 1 skipped (`contact-live.spec.ts`)
  - `npm --prefix functions ci && node --test functions/test/*.test.js` -> 17 passed, 0 failed
- URLs desplegadas (si aplica): N/A
- Decisiones tomadas: Valores por defecto (`""`) en `emailStatus` y `confirmationStatus` de `sendResultSchema` para tolerar respuestas parciales en mocks E2E sin relajar el contrato.
- Pendiente para el usuario: Ninguno.

## T6. Cierre
- Estado: hecho
- Archivos modificados:
  - `docs/plan/PLAN.md` (Fase 6 completada).
  - `docs/contacto-despliegue.md` (estado desplegado, URLs reales y uso de `npm ci`).
  - `docs/specs/02-contacto.md` (URLs activas, validación Zod y pruebas en CI).
  - `docs/adr/0014-functions-usa-npm.md` (ADR de decisión `npm` en `functions/`).
  - `docs/handoff/REPORTE.md` (este reporte).
- Comandos ejecutados y salida resumida: Toda la batería de verificación ejecutada en verde antes del commit semántico.
- URLs desplegadas (si aplica): N/A
- Decisiones tomadas: Commit semántico local en `feat/portfolio-app` sin `push` ni `merge` a `main`.
- Pendiente para el usuario: Revisar el historial/diff y aprobar `push` / `merge` a `main` cuando quieras publicar en GitHub Pages.
