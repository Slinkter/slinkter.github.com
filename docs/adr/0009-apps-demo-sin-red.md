# ADR-0009: Las 4 apps son demos sin red

- **Estado:** Aceptado (pedido del propietario)
- **Fecha:** 2026-12-07
- **Reemplaza:** las partes de ADR-0004, ADR-0005 y de los ADR de cada app sobre APIs externas y Firebase

## Contexto
DevBites, PokeVerse, NexShop y SocialGallery deben funcionar sin conectarse a servidores, backends ni servicios de terceros.

## Decisión
1. DevBites, PokeVerse, SocialGallery y el clima: `installDemoTransport` sustituye `fetch` al arrancar y responde con datos de `src/app/demo.ts`. Repositorios, validación y pruebas no cambian; sus URLs son solo identificadores.
2. NexShop: catálogo local y `localStorage`. Se eliminan Firebase, DummyJSON, FakeStore, `firestore.rules` y `.env.example`.
3. Imágenes: SVG generados en `data:` (`demoImage`).
4. CSP de producción: `connect-src 'self'` e `img-src 'self' data:`.
5. Playwright falla si una app pide algo fuera de su propio origen.

## Consecuencias
- **Positivas:** sin cuotas, claves ni caídas externas; sin avisos en `pnpm audit --prod` del workspace.
- **Negativas:** datos ficticios y limitados (por ejemplo, 12 Pokémon); el clima es simulado.
- **Límites:** los enlaces salientes (como perfiles de GitHub) siguen siendo enlaces. "Usar mi ubicación" usa la geolocalización del navegador. La portada y su formulario de contacto no forman parte de esta decisión.
