# ADR-0006: Publicar solo con GitHub Actions y retirar la rama `gh-pages`

- **Estado:** Propuesto (pasa a Aceptado al cambiar la configuración de Pages)
- **Fecha:** 2026-12-07
- **Complementa a:** ADR-0003 (corrige su descripción del método vigente)

## Contexto
- La API de GitHub indica que Pages usa `build_type: legacy` con origen en la rama `gh-pages` (último commit: 2026-03-03).
- Sin embargo, el sitio en vivo corresponde al despliegue de `actions/deploy-pages` desde `main` del 2026-10-19: su fecha de modificación coincide y sus archivos no están en `gh-pages`.
- Conviven así una configuración que apunta a un método y despliegues hechos con otro. Un push a `gh-pages` podría reemplazar el sitio con una versión antigua.

## Decisión
1. El único método de publicación es `.github/workflows/deploy.yml`: un push a `main` valida, compila y publica `dist/`.
2. En **Settings → Pages → Source** se selecciona **GitHub Actions** (`build_type: workflow`).
3. Se retira el script `gh-pages` de `package.json`.
4. La rama `gh-pages` se conserva sin cambios como respaldo. Borrarla requiere otra decisión.

## Consecuencias
- **Positivas:** una sola fuente de publicación; lint, tipos y pruebas unitarias se ejecutan antes de publicar.
- **Negativas:** ya no existe publicación manual desde la terminal. Fusionar en `main` publica el sitio.
- **Pendiente:** las pruebas de navegador (Playwright) no se ejecutan en el workflow.

## Cómo volver atrás
- **Contenido:** revertir el merge en `main` con `git revert`; el workflow vuelve a publicar la versión anterior. El estado previo también está en el tag local `backup-pre-portfolio-v2`.
- **Método:** volver a seleccionar la rama `gh-pages` en Settings → Pages. Publicaría la versión de marzo de 2026, no la actual.

## Verificación
```bash
gh api repos/Slinkter/slinkter.github.com/pages --jq .build_type   # workflow
gh run list --branch main --limit 1                                 # success
curl -sI https://slinkter.github.io/ | grep -i last-modified
```
