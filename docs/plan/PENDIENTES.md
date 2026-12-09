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
- [ ] Unir la `NotFoundPage`, repetida en las 4 demos.
- [ ] Unir la política de reintentos de TanStack Query, repetida entre demos (`shared/lib/queryClient.ts`).
- [ ] Declarar `tailwindcss` en `packages/ui/package.json` (lo importa `src/styles/index.css`).
- [ ] Reducir los archivos JS de más de 500 kB (DevBites, NexShop y SocialGallery).
- [ ] Confirmar que las pruebas sigan en `pre-push` y no en `pre-commit`.
- [ ] Quitar la mención a Firestore del texto visible en el checkout de NexShop (es una demo local).
