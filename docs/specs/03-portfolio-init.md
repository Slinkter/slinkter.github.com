# Spec P-03 — Inicialización de `apps/portfolio`

Historias: HU-P01 a HU-P05 (se mantienen). Código: `apps/portfolio/`. Decisiones: ADR-0010, ADR-0011, ADR-0012, ADR-0013.

## Propósito
Migrar la portada de `src/` (raíz) a `apps/portfolio` con el stack del monorepo, sin cambiar contenido ni contratos visibles, y con un único design system compartido con las 4 apps.

## Fuera de alcance
- Rediseño de contenido o nuevos proyectos.
- Monolito (descartado).
- Confirmación de correo al remitente (requiere dominio verificado en Resend).
- Subir `firebase-functions` a v7.
- Cambios en `functions/` o en secretos.

## Contrato (rutas, anclas, ids y entorno)
- **Rutas:** `/` (portada). Demos: `/projects/<slug>/` con `slug` ∈ {`devbites`, `pokeverse`, `nexshop`, `socialgallery`}.
- **Anclas y ids que se conservan:** `#hero`, `#skills`, `#projects`, `#experimental`, `#contact`, `#contenido` (`<main>`, `tabIndex=-1`), `#ticketId`, `#mobile-menu`.
- **Etiquetas del formulario:** "Nombre Completo", "Correo Electrónico", "Mensaje"; botón "Enviar Mensaje".
- **Enlace de demo:** nombre accesible "Ver demo de <nombre>" visible en el texto.
- **Entorno (Vite):** `VITE_API_URL` (POST `sendContactEmail`), `VITE_STATUS_URL` (GET `checkMessageStatus`). Sin variable, se usa el valor por defecto configurado.
- **Errores del formulario:** 400 muestra los mensajes de validación; red caída o timeout (15 s) muestran un mensaje claro, nunca "Load failed".

## Criterios de aceptación
- **Given** `pnpm install` **When** `pnpm build` **Then** `dist/` contiene la portada en `/`, las 4 demos en `/projects/<slug>/` y `404.html`.
- **Given** la portada **When** el usuario navega solo con teclado **Then** el skip link lleva a `#contenido`, las anclas mueven el foco al destino, el menú móvil se cierra con Escape y el modal atrapa el foco.
- **Given** un envío de formulario con el servicio disponible **When** se confirma **Then** se muestra el número de ticket y el rastreador lo encuentra.
- **Given** un envío con el servicio caído **Then** se muestra un mensaje de error comprensible y los datos escritos se conservan.
- **Given** tema claro u oscuro **Then** portada y apps usan los mismos tokens y la misma tipografía, con contraste WCAG 2.2 AA.
- **Given** `prefers-reduced-motion: reduce` **Then** no hay animaciones de entrada ni desplazamiento suave.
- **Given** una demo **When** se carga **Then** no realiza peticiones fuera de su origen (ADR-0009).
- **Given** la CSP de la portada **Then** `connect-src` solo incluye los orígenes de las Cloud Functions configuradas.

## Estados (carga, vacío, error)
- **Carga:** skeletons de Skills, Experiencia, Apps y Contacto mientras se cargan los módulos.
- **Vacío:** si `projectWorks` no tiene elementos visibles, la sección se oculta sin romper el layout.
- **Error de envío:** `role="alert"` con el mensaje; el formulario conserva sus datos.
- **Error de rastreo:** `role="alert"` con "No se encontró el mensaje" o el error de red.

## Accesibilidad y seguridad
- WCAG 2.2 AA en ambos temas: texto ≥ 4.5:1, controles y estados ≥ 3:1.
- Skip link como primer elemento enfocable; un solo `<main>`; `lang="es"`; `prefers-reduced-motion` respetado.
- Imágenes con `alt`; enlaces que abren en pestaña nueva lo indican en su nombre accesible.
- CSP estricta por ADR-0013. Sin secretos en el repo; `import "@portfolio/shared/zod"` como primera línea de `main.tsx`.

## Preguntas resueltas
- El paquete se llama `@portfolio/portfolio`.
- `apps/portfolio/src/assets/works/` se usa en `entities/project/model/data.ts`. Se conserva.
- Las imágenes `api01` a `api12` no se usaban y se borraron (ADR-0017).

## Preguntas abiertas
- Decidir si el trabajo con `hidden: true` se elimina del código o solo se oculta.
