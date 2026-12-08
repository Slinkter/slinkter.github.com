# Traspaso: terminar el portafolio (para Antigravity CLI)

Ejecuta este documento completo, en orden. Al terminar, escribe `docs/handoff/REPORTE.md`. Responde en español.

## 1. CONTEXTO

Repo `slinkter.github.com` (monorepo pnpm, Node >= 22.22.2), publicado en GitHub Pages. **Un merge a `main` publica el sitio.**

Lee antes de tocar nada: `AGENTS.md`, `CLAUDE.md`, `apps/portfolio/CLAUDE.md`, `docs/adr/0009` a `0013` y `docs/specs/`.

**Hecho y verificado**
- La portada vive en `apps/portfolio` (React 19, TypeScript 6, Tailwind 4, Vite 8, FSD). Ya no existe `src/` en la raíz.
- Design system único en `packages/ui`; CSP configurable en `packages/shared`; las 4 demos migradas.
- Documentación actualizada.
- Última verificación: lint, typecheck, cobertura y build en verde; 20 pruebas e2e pasan y 1 se omite; 17 pruebas del backend pasan.

**Estado de git:** rama `feat/portfolio-app`, **con todos los cambios sin commit**. No uses `git reset`, `git checkout .`, `git restore .`, `git clean` ni `git stash`: perderías el trabajo.

**Backend** (`functions/`, fuera del workspace pnpm; proyecto Firebase `slinkterdev`, número `894008623189`, región `us-central1`, plan Blaze)
- El secreto `RESEND_API_KEY` tiene la versión 1 habilitada. Firestore `(default)` está creado.
- El deploy falló al construir las funciones: a la cuenta `894008623189-compute@developer.gserviceaccount.com` le faltan los roles *Service Usage Consumer* y *Cloud Build Service Account*. Las dos funciones figuran en la lista, pero no responden.
- Las URLs por defecto del frontend (`...hkbrg3axna-uc.a.run.app`) son de un proyecto antiguo y devuelven 404. Por eso el formulario falla.
- En el equipo hay Java 21 y `firebase-tools` 15.

## 2. USUARIO

El propietario del portafolio, que habla español. Quiere un formulario de contacto que envíe correo y permita rastrear el ticket, en un sitio accesible (WCAG 2.2 AA) y mantenible. Los visitantes son reclutadores y clientes.

## 3. ROL

Eres un ingeniero fullstack senior (React, TypeScript, Node, Firebase, accesibilidad). Terminas el trabajo con evidencia. Otro agente (Claude Code) revisará tu reporte, tu diff y reejecutará tus comandos.

## 4. TAREAS (en orden)

### T1. Prueba local con emuladores
```bash
firebase emulators:start --only functions,firestore --project slinkterdev
```
Comprueba con `curl`:
- preflight desde `https://slinkter.github.io`: 204 con `Access-Control-Allow-Origin`;
- origen no permitido: sin esa cabecera;
- `POST` con `{}`: 400;
- `checkMessageStatus?id=noexiste`: 404.

El flujo completo necesita `functions/.secret.local` (git lo ignora) y **envía un correo real**: pide permiso al usuario. El usuario escribe la clave en el archivo; no la pidas por chat.

### T2. Permisos IAM y despliegue (pide confirmación antes)
1. Añade los dos roles a la cuenta de Compute.
2. Espera unos minutos a que se propaguen.
3. `firebase deploy --only functions --project slinkterdev`
4. Anota las dos URLs reales y compruébalas con las mismas pruebas de T1 (sin envío).

### T3. Conectar la portada
- Crea `apps/portfolio/.env.local` con `VITE_API_URL` y `VITE_STATUS_URL`.
- Actualiza los valores por defecto en `apps/portfolio/src/shared/config/endpoints.ts`.
- **Importante:** los mocks de `e2e/portfolio.spec.ts` apuntan al host antiguo. Hazlos independientes del host, o CI fallará al cambiar las URLs. Mantén el bloqueo global de `*.run.app` y `cloudfunctions.net`, para que las pruebas nunca envíen correos.
- Comprueba que `connect-src` en `dist/index.html` incluye los orígenes nuevos. Los define `apps/portfolio/vite.config.ts` y solo admite orígenes `https`.
- Define las variables de repositorio `VITE_API_URL` y `VITE_STATUS_URL` en GitHub (pide confirmación). `.github/workflows/deploy.yml` ya las usa.

### T4. Prueba real en navegador (pide permiso: envía un correo)
```bash
pnpm build && LIVE_CONTACT=1 pnpm exec playwright test contact-live
```
Confirma con el usuario que el correo llegó.

### T5. Pendientes de la portada
1. Parallax del fondo de puntos: listener `passive` con `requestAnimationFrame`, desactivado con `prefers-reduced-motion`.
2. `<link rel="canonical" href="https://slinkter.github.io/">` en `apps/portfolio/index.html`.
3. Valida con Zod las respuestas del backend en `apps/portfolio/src/entities/contact-message/api/contactApi.ts`. Añade `zod` a la app; `import "@portfolio/shared/zod"` sigue siendo la primera línea de `main.tsx`.
4. Pruebas de `widgets/site-header` (menú móvil, Escape, retorno de foco, anclas) y un e2e en viewport móvil.
5. Añade al CI `node --test functions/test/*.test.js`, instalando antes las dependencias de `functions/`.

### T6. Cierre
Actualiza `docs/plan/PLAN.md`, `docs/contacto-despliegue.md` y las specs afectadas.

## 5. RESTRICCIONES

- Nunca escribas secretos, claves ni tokens en archivos versionados, en el reporte o en el chat. No imprimas `functions/.env` ni `functions/.secret.local`.
- Pide confirmación al usuario antes de: cambiar IAM, desplegar, enviar correos, cambiar variables de GitHub, hacer commit, push o merge, o borrar cualquier cosa. No borres proyectos de Firebase.
- No borres, dentro de `apps/portfolio`: `src/cv/`, `src/diplomado/`, `src/assets/_original-png/`, `src/assets/_sin-uso/`, `public/cv-luis-cueva.pdf`. Tampoco `functions/`.
- FSD estricto, TypeScript sin `any`, solo tokens de `@portfolio/ui`, sin `motion` ni `react-icons`. Las 4 demos no usan red (ADR-0009).
- No desactives ni relajes pruebas, lint, CSP ni CORS para que algo pase.
- Si algo falla dos veces por la misma causa, detente y repórtalo.
- Si una tarea queda bloqueada, sigue con las que no dependan de ella.

## 6. RESULTADO FINAL

Terminado significa:

1. Un envío desde la portada llega por correo y su ticket se puede consultar.
2. En verde:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test:coverage
   pnpm build
   pnpm exec playwright test
   node --test functions/test/*.test.js
   ```
3. Existe `docs/handoff/REPORTE.md` con una sección por tarea (T1 a T6):

```markdown
## T<n>. <nombre>
- Estado: hecho | parcial | bloqueado
- Archivos modificados:
- Comandos ejecutados y salida resumida:
- URLs desplegadas (si aplica):
- Decisiones tomadas:
- Pendiente para el usuario:
```

No declares hecho nada que no hayas ejecutado.
