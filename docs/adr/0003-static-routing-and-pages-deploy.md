# ADR-0003: Despliegue único en GitHub Pages (`actions/deploy-pages`) y recarga SPA en `/projects/<app>/`

## Contexto
En la auditoría de Fase 0 se detectó que `slinkter.github.com` tiene GitHub Pages configurado como `build_type: legacy` (rama `gh-pages`), mientras que `.github/workflows/deploy.yml` despliega mediante `actions/upload-pages-artifact` + `actions/deploy-pages` y `package.json` conserva el script manual `gh-pages -d dist`. Además, al recargar rutas profundas (`/projects/<app>/...`) en GitHub Pages, el servidor siempre entrega el `404.html` de la raíz del sitio, no los `404.html` internos de subcarpetas.

## Decisión
1. **Un único método de publicación:** GitHub Actions (`actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`), eliminando el script `gh-pages` de `package.json` y solicitando cambiar `build_type` a `workflow` en la configuración de Pages al aprobar la Fase 5.
2. **Rutas SPA con recarga garantizada y CSP estricta:**
   - Cada app compila con `base: "/projects/<app>/"` y usa `BrowserRouter` con `basename={import.meta.env.BASE_URL}`.
   - El script unificado `scripts/build-all.mjs` genera en `dist/404.html` una página estática que carga un script externo (`/404-redirect.js`, evitando inline scripts para compatibilidad con CSP) el cual detecta prefijos `/projects/<app>/<subpath>` y redirige a `/projects/<app>/?p=/<subpath>`.
   - Al arrancar cada app, `restoreSpaPath()` (desde `@portfolio/shared`) restaura la URL limpia mediante `window.history.replaceState` antes de montar React Router.

## Consecuencias
- **Positivas:** URLs limpias, recarga funcional en GitHub Pages y en `vite preview`, cero scripts inline y pipeline único reproducible.
- **Negativas:** requiere cambiar `build_type` a `workflow` en GitHub Pages una única vez (aprobado por el propietario del repo).
