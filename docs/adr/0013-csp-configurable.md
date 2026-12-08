# ADR-0013: `createCspPlugin` acepta orígenes configurables

- **Estado:** Aceptado
- **Fecha:** 2026-12-08
- **Complementa:** ADR-0009 (demos sin red)

## Contexto
`createCspPlugin()` en `@portfolio/shared` fija `connect-src 'self'`, `img-src 'self' data:` y `font-src 'self' data:`. La portada necesita llamar a sus Cloud Functions (`*.run.app` o `cloudfunctions.net`), y las demos deben seguir sin red.

## Decisión
1. `createCspPlugin(options?)` acepta `connectSrc`, `fontSrc` e `imgSrc`, que se añaden a los valores por defecto.
2. Sin opciones, el resultado es idéntico al actual.
3. `apps/portfolio` pasa como `connectSrc` solo el origen de `VITE_API_URL` y `VITE_STATUS_URL`.
4. Las 4 demos no pasan opciones y mantienen `connect-src 'self'` (ADR-0009).

## Consecuencias
- **Positivas:** la portada puede contactar su backend con una CSP estricta; las demos no cambian.
- **Negativas:** cada origen nuevo requiere una entrada explícita.
- **Verificación:** test unitario de `createCspPlugin` con y sin opciones; build de producción con la CSP resultante revisada en `dist/index.html`.
