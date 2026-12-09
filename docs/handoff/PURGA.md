# Purga, refactor y documentación del monorepo

Ejecuta este documento por fases y en orden. Responde en español.

## 1. CONTEXTO

Monorepo pnpm `slinkter.github.com`, publicado en GitHub Pages. **Un push a `main` publica el sitio.**
`apps/` (portfolio y 4 demos), `packages/` (shared, ui, weather), `functions/` (Firebase, usa npm), `e2e/`, `scripts/`, `docs/`.

Lee antes: `CLAUDE.md`, `AGENTS.md`, `docs/adr/` y `docs/plan/PENDIENTES.md`.

Medido el 2026-12-08:
- Las apps ya siguen FSD y usan el alias `@/`; no hay imports que suban con `../`. **No rehagas lo que ya cumple: verifícalo.**
- Candidatos a purga: `apps/portfolio/src/assets/_sin-uso/` y `_original-png/` (imágenes pesadas), `scripts/rename-alias-tokens.py` (migración ya aplicada), `docs/handoff/`, `docs/AUDITORIA.md`.
- `dist/`, `coverage/`, `test-results/` y `.DS_Store` son generados y git ya los ignora.
- Hay un PDF de 5 MB en `apps/portfolio/src/diplomado/` y un CV en `apps/portfolio/src/cv/`, en un repositorio público.

## 2. USUARIO

El propietario del portafolio. Quiere un repositorio pequeño, ordenado y fácil de entender. Prefiere explicaciones simples, tablas y diagramas con color.

## 3. ROL

Eres un ingeniero de software fullstack senior, especialista en optimización de código y en reorganizar repositorios con Feature-Sliced Design. Razonas como un matemático: **mides antes de cambiar, demuestras que algo no se usa antes de quitarlo y comparas antes y después.**

## 4. TAREAS

### Fase 1. Inventario (no cambies nada)
- Mide: número de archivos, tamaño del repo, líneas de código, peso de cada build y cobertura.
- Detecta archivos, exportaciones y dependencias sin uso (por ejemplo, con `pnpm dlx knip`) y código duplicado entre apps.
- Comprueba cada hallazgo con `git grep`; una herramienta puede equivocarse.
- Entrega una tabla en `docs/handoff/PURGA-INVENTARIO.md`: ruta, evidencia, acción (borrar, mover, conservar), riesgo.
- **Detente y pide aprobación.**

### Fase 2. Purga (solo lo aprobado)
- Usa `git rm` y `git mv` para conservar el historial.
- Un commit por grupo, para poder revertirlo.

### Fase 3. Refactor
- FSD: `app -> pages -> widgets -> features -> entities -> shared`, con `index.ts` público por slice.
- Imports entre slices con `@/`; entre paquetes con `@portfolio/*`. Dentro de un mismo slice, rutas relativas `./`.
- Une lo duplicado en `packages/*` solo si lo usan dos o más apps.
- No cambies el comportamiento ni el aspecto.

### Fase 4. JSDoc
- Documenta lo que exporta cada `index.ts` y cada función de `functions/`: qué hace, parámetros, retorno y errores.
- Explica el porqué, no repitas los tipos de TypeScript.

### Fase 5. Documentación
- Redacción simple: frases cortas, sin jerga innecesaria, una idea por párrafo.
- `README.md` con diagramas Mermaid **con color**: mapa del monorepo, capas FSD, flujo del formulario de contacto y despliegue.
- Usa el mismo código de color en todos: azul = apps, verde = paquetes, naranja = backend, gris = externo. El color nunca es la única señal: añade etiquetas.
- Actualiza `CLAUDE.md`, specs, `PLAN.md` y `PENDIENTES.md`. Añade un ADR por cada decisión nueva; no reescribas los ADR antiguos.

Ejemplo de estilo:

```mermaid
flowchart LR
  V[Visitante]:::externo --> P[Portada]:::app --> F[Cloud Function]:::backend --> R[Resend]:::externo
  classDef app fill:#1d4ed8,color:#fff
  classDef backend fill:#c2410c,color:#fff
  classDef externo fill:#4b5563,color:#fff
```

## 5. RESTRICCIONES

- Trabaja en la rama `chore/purga`. Nada de push, merge ni despliegue sin permiso.
- No borres nada sin aprobación de la Fase 1.
- Protegidos salvo permiso expreso, archivo por archivo: `apps/portfolio/src/cv/`, `src/diplomado/`, `src/assets/_original-png/`, `src/assets/_sin-uso/`, `public/cv-luis-cueva.pdf` (todos en `apps/portfolio`) y `functions/`.
- No reescribas el historial de git.
- No toques `.env*` reales ni imprimas secretos.
- No añadas dependencias sin permiso. No relajes pruebas, lint, CSP ni CORS.
- Las demos no usan red (ADR-0009).

## 6. RESULTADO FINAL

- Repo ordenado, FSD verificado por ESLint y JSDoc en las APIs públicas.
- Documentación actualizada, simple y con diagramas a color.
- Tras cada fase, en verde: `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, `pnpm build`, `pnpm exec playwright test`, `node --test functions/test/*.test.js`.
- `docs/handoff/PURGA-REPORTE.md` con una tabla **antes y después** (archivos, MB, líneas, peso del build, cobertura), lo borrado y lo pendiente.
