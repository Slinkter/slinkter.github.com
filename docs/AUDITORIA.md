# Auditoría técnica — 2026-12-07

> **Nota: foto histórica.** Describe el repositorio del 2026-12-07. Muchas rutas y hallazgos ya no aplican. No la uses como lista de tareas: lo vigente está en [plan/PENDIENTES.md](plan/PENDIENTES.md).

Rama revisada: `feat/portfolio-v2`. Alcance: portada, 4 apps, 3 paquetes y `functions/`.

## Veredicto

Las apps (`apps/*`, `packages/*`) tienen un nivel profesional. La portada (`src/`) y el backend (`functions/`) están por debajo: sin tipos, sin pruebas unitarias, con fallos de accesibilidad y seguridad.

## Comprobaciones ejecutadas

| Control | Resultado |
|---|---|
| `pnpm lint` | Pasa |
| `pnpm typecheck` | Pasa (no cubre `src/` ni `functions/`) |
| `pnpm test:coverage` | Pasa. `packages/ui` solo 58 % de sentencias; el resto supera 90 % |
| `pnpm build` | Pasa |
| `pnpm test:e2e` | 6 de 6 |
| `pnpm audit --prod` (workspace) | 11 avisos (1 crítico, 9 altos, 1 bajo), los listados vienen de `firebase` en NexShop |
| `pnpm audit --prod` (`functions/`) | 116 avisos (7 críticos, 60 altos) |

No se ejecutó: Lighthouse, lector de pantalla, NexShop contra un Firebase real, ni las Functions en emulador. Los hallazgos de esas áreas salen de leer el código.

## Actualización: apps en modo demo

Tras [ADR-0009](adr/0009-apps-demo-sin-red.md): FUN-01 queda resuelto (se retiró Firebase) y `pnpm audit --prod` del workspace no reporta avisos. La tabla de comprobaciones refleja el estado anterior. SEC-*, A11Y-02 a A11Y-05 y `functions/` siguen abiertos. A11Y-01 se corrigió con `--brand-primary` más oscuro en tema claro y el token `--on-brand`.

## Hallazgos

Prioridad: **P0** corregir antes de publicar, **P1** siguiente iteración, **P2** mejora.

### Seguridad

| ID | P | Hallazgo | Evidencia | Acción |
|---|---|---|---|---|
| SEC-01 | P0 | El nombre, correo y mensaje se insertan en el HTML del correo sin escapar | `functions/emailSender.js:7-25` | Escapar HTML |
| SEC-02 | P0 | Endpoint público de envío sin validación de tipo o longitud, sin límite de peticiones y con CORS abierto | `functions/index.js:6,13-31` | Validar esquema, App Check o rate limit, restringir origen |
| SEC-03 | P0 | El cuerpo completo de la petición se guarda en Firestore (`...contactData`) | `functions/emailSender.js:78` | Guardar solo campos permitidos |
| SEC-04 | P1 | `error.message` interno se devuelve al cliente | `functions/index.js:48` | Mensaje genérico |
| SEC-05 | P1 | Dependencias de `functions/` muy atrasadas (`firebase-functions` 4, `firebase-admin` 11) | `functions/package.json` | Actualizar y probar en emulador |
| SEC-06 | P2 | La consulta de estado devuelve el nombre del remitente a quien tenga el ID | `functions/index.js:105` | Omitirlo |
| SEC-07 | P2 | La portada no tiene CSP; las apps sí | `index.html` | Reutilizar `createCspPlugin` |

### Funcionalidad

| ID | P | Hallazgo | Evidencia | Acción |
|---|---|---|---|---|
| FUN-01 | Resuelto | En modo Firebase el checkout de NexShop no puede completarse: no hay autenticación, los pedidos solo se guardan en local y descontar stock exige rol admin según las reglas. El pedido local se crea antes del fallo, así que reintentar lo duplica | `placeOrder.ts`, `firebaseProductAdapter.ts`, `firestore.rules` | Retirar el modo Firebase o completarlo con Auth y una Function transaccional |
| FUN-02 | P1 | La spec de carrito no coincide con el código: menciona `entities/cart` y `CheckoutSuccessPage` (no existen) y estado `confirmed` (el código crea `pending`) | `apps/nexshop/docs/specs/02-cart-and-checkout.md` | Alinear spec o código |
| FUN-03 | P1 | Cuatro enlaces sociales apuntan a `#` (YouTube, Facebook, Twitch, Kick) | `ContactLinks.jsx` | Completar o quitar |
| FUN-04 | P2 | La URL de consulta de estado está fija en el código, con un `TODO` | `contactService.js` | Variable de entorno |

### Accesibilidad (WCAG 2.2 AA)

| ID | P | Hallazgo | Evidencia | Acción |
|---|---|---|---|---|
| A11Y-01 | Resuelto | Contraste del color de marca: 1.80:1 con texto blanco y 1.71:1 como texto sobre el fondo claro (mínimo 4.5:1) | `src/index.css:15` | Token de texto más oscuro en tema claro; texto oscuro sobre cian |
| A11Y-02 | P1 | El modal no mueve, atrapa ni devuelve el foco | `AppShowcaseModal.jsx` | `<dialog>` nativo |
| A11Y-03 | P1 | Sin `<main>` ni enlace para saltar al contenido | `src/App.jsx` | Añadirlos |
| A11Y-04 | P1 | El enlace de demo sobre la imagen es invisible al recibir foco por teclado | `ProjectCard.jsx` | `group-focus-within` |
| A11Y-05 | P2 | Errores del rastreador sin `role="alert"`; el campo no tiene etiqueta | `MessageTracker.jsx` | Añadirlos |

### SEO, rendimiento y mantenimiento

| ID | P | Hallazgo | Acción |
|---|---|---|---|
| WEB-01 | P1 | Sin Open Graph, URL canónica, `sitemap.xml` ni `robots.txt`; favicon por defecto de Vite | Añadirlos |
| WEB-02 | P2 | Imágenes de trabajos cargadas desde `raw.githubusercontent.com/.../main` | Importarlas como las demás |
| WEB-03 | P2 | El tema ignora `prefers-color-scheme` | Usarlo como valor inicial |
| CI-01 | P1 | Playwright no se ejecuta en CI | Añadir paso antes de publicar |
| CI-02 | P1 | Sin auditoría de dependencias en CI | `pnpm audit` y Dependabot |
| MNT-01 | P2 | `projectBasics.js` duplica los datos de `projects.js` | Borrar la copia |
| MNT-02 | P2 | Sin `LICENSE` | Decidir licencia |
| DOC-01 | P1 | `GEMINI.md` describía un stack y carpetas que ya no existen | Corregido en esta revisión: apunta a `AGENTS.md` |
| DOC-02 | P2 | ADR-0006 sigue en "Propuesto" | Cambiar Pages a GitHub Actions y marcarlo Aceptado |

## Estado documental antes de esta revisión

| Artefacto | Apps | Portada y backend |
|---|---|---|
| ADR | Sí | Solo decisiones del monorepo |
| Specs con Given/When/Then | Sí (4 por app) | No |
| Historias de usuario | No | No |
| Design system documentado | Tokens en código, sin guía | No |
| PRD / visión | No | No |
| Guía para agentes de IA | `CLAUDE.md` | `GEMINI.md` desactualizado |

## Orden sugerido

1. SEC-01 a SEC-03 y A11Y-01.
2. FUN-01 (decidir), SEC-05, CI-01, CI-02.
3. A11Y-02 a A11Y-04, WEB-01, FUN-02, FUN-03.
4. Resto P2.
