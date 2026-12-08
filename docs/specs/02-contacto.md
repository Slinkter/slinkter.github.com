# Spec P-02 — Contacto y rastreo

Historias: HU-P06, HU-P07, HU-T01. Código: `apps/portfolio/src/features/contact/`, `apps/portfolio/src/features/message-tracker/`, `functions/`.

## Contrato

Las dos funciones se despliegan en el proyecto Firebase `slinkterdev`, región `us-central1`. El despliegue de `functions/` está **pendiente** (ver [`docs/contacto-despliegue.md`](../contacto-despliegue.md)); el contrato describe el código, no un servicio activo.

### `POST sendContactEmail`
Petición: `{ "nombreCompleto": string, "email": string, "mensaje": string }`

Respuesta correcta (200): `{ "success": true, "message": "Mensaje enviado correctamente", "data": { "id": string | null, "emailStatus": "sent_to_admin", "confirmationStatus": "disabled" | "sent" | "failed" } }`

- `id` es `null` si el aviso se envió pero el registro no se pudo guardar en Firestore.
- `confirmationStatus` es `"disabled"` mientras `SEND_CONFIRMATION` no sea `true`.

Errores: 400 si la validación falla (`success: false` con el motivo), 405 si el método no es POST, 502 si el proveedor de correo rechaza el aviso, 500 con mensaje genérico ante un error interno.

### `GET checkMessageStatus?id=<id>`
Petición: `id` con formato `^[A-Za-z0-9_-]{1,64}$`.

Respuesta (200): `{ "success": true, "data": { "id", "estado", "fecha", "nombre" } }`. `estado` vale `"Recibido"` por defecto; `fecha` es la fecha en formato `es-PE` o `"Desconocida"`. La respuesta nunca incluye el correo ni el mensaje.

Errores: 400 si falta `id` o no tiene el formato válido, 404 si no existe, 405 si el método no es GET, 500 ante un error interno.

## Criterios de aceptación (comportamiento actual)
- **Given** los tres campos completos **When** envía **Then** ve la confirmación con su código y el formulario se limpia.
- **Given** un envío en curso **Then** los campos y el botón se deshabilitan.
- **Given** un fallo **Then** ve el error y conserva lo escrito.
- **Given** un código válido **When** pulsa "Rastrear" **Then** ve estado y fecha.
- **Given** un código inexistente **Then** ve un mensaje de error.

## Reglas de backend

Límites tomados de `functions/validation.js`. Se aplican después de recortar espacios.

| Regla | Valor implementado |
|---|---|
| `nombreCompleto` | obligatorio, máximo 100 caracteres |
| `email` | obligatorio, formato `texto@texto.texto`, máximo 254 caracteres |
| `mensaje` | obligatorio, máximo 2000 caracteres |
| Campos extra | se descartan; solo se usan los tres campos conocidos |
| Cuerpo no válido | 400 (`null`, arreglos, primitivos o campos que no son texto) |
| HTML en el correo | escapado (`&`, `<`, `>`, `"`, `'`) |
| Origen permitido (CORS) | `https://slinkter.github.io`, `http://localhost:5173`, `http://localhost:4173` y `http://127.0.0.1:4173`. Las peticiones sin cabecera `Origin` no llevan contexto de navegador y no se bloquean por CORS |
| Confirmación al remitente | desactivada por `SEND_CONFIRMATION` (por defecto `false`); un fallo en ella no invalida el envío |

- **Given** una petición que incumple las reglas **Then** responde 400 sin enviar correo ni escribir en Firestore.
- **Given** un error interno **Then** responde 500 con mensaje genérico.
- **Given** un origen no permitido **Then** el navegador bloquea la respuesta (CORS).
- **Pendiente:** abuso. No hay App Check ni límite de peticiones por IP; la función no está protegida frente a envíos masivos.

## Pruebas
- Backend: `node --test functions/test/*.test.js` (sin red; cubre validación, escape HTML y el caso sin `RESEND_API_KEY`).
- Portada: Playwright intercepta `*.run.app` y `cloudfunctions.net`: nunca se envían correos reales. Mantener esa regla.
