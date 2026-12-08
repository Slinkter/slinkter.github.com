# Spec P-01 — Portada

Historias: HU-P01 a HU-P05. Código: `apps/portfolio/src/` (ADR-0010).

## Propósito
Página única: Hero, Habilidades, Experiencia, Apps Android, Proyectos web, Contacto y Rastreador.

## Criterios de aceptación

Los marcados con ⚠ describen el comportamiento **esperado** y hoy no se cumplen.

### CV
- **Given** un visitante en el Hero **When** pulsa "Descargar CV" **Then** descarga el PDF.

### Navegación
- **Given** cualquier posición **When** elige un enlace del menú **Then** la página se desplaza a la sección sin quedar tapada por la barra.
- **Given** una pantalla móvil con el menú abierto **When** elige un enlace **Then** el menú se cierra.
- **Given** un usuario de teclado **When** pulsa Tab al cargar **Then** puede saltar al contenido principal.

### Proyectos
- **Given** la sección de proyectos **Then** muestra las 4 apps con captura local y enlace a `/projects/<app>/`.
- **Given** un trabajo con `hidden: true` **Then** no se muestra.
- ⚠ **Given** foco de teclado en el enlace sobre la imagen **Then** el enlace es visible.

### Ficha Android
- **Given** una app con `details` **When** se activa su botón de información **Then** se abre un diálogo con resumen, módulos y etiquetas.
- **Given** el diálogo abierto **When** pulsa Escape, el fondo o "Cerrar" **Then** se cierra.
- **Then** el foco entra al abrir, no sale mientras está abierto y vuelve al botón al cerrar.

### Tema
- **Given** un tema elegido **When** recarga **Then** se mantiene.
- **Given** una primera visita con el sistema en oscuro **Then** se usa el tema oscuro.
- ⚠ **Then** todo texto cumple contraste 4.5:1 en ambos temas.

### Resiliencia
- **Given** una sección diferida cargando **Then** se muestra su skeleton.
- **Given** un error en Contacto o Rastreador **Then** el resto de la página sigue funcionando.
