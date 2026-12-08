# Lista de pendientes

Actualizada: 2026-12-08. Marca cada punto al terminarlo.

## Prioridad alta
- [ ] Rotar la clave de Resend: crear otra, `firebase functions:secrets:set RESEND_API_KEY --project slinkterdev`, desplegar y revocar la anterior.
- [ ] Enviar un mensaje desde el sitio publicado y comprobar el ticket `MSJ-XXXXXX` y la hora de Lima.

## Prioridad media
- [ ] Revisar las 9 vulnerabilidades moderadas de `functions/` (`npm audit`).
- [ ] Actualizar `firebase-functions` (el despliegue avisa de cambios incompatibles).
- [ ] Actualizar las acciones de GitHub que aún usan Node 20 (aviso del CI).
- [ ] Limitar los intentos de consulta de tickets y de envío del formulario (ADR-0015).

## Prioridad baja
- [ ] Verificar un dominio en Resend y activar la confirmación al visitante (`SEND_CONFIRMATION=true`).
- [ ] Revisar el icono de LinkedIn de `packages/ui` (es un dibujo propio, no el oficial).
- [ ] Decidir qué hacer con las imágenes de `apps/portfolio/src/assets/_sin-uso/`.
- [ ] Confirmar que las pruebas sigan en `pre-push` y no en `pre-commit`.
