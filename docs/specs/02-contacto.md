# Spec P-02 — Contacto y rastreo

Historias: HU-P06, HU-P07, HU-T01. Código: `src/features/contact/`, `functions/`.

## Contrato

### `POST sendContactEmail`
Petición: `{ "nombreCompleto": string, "email": string, "mensaje": string }`

Respuesta correcta: `{ "success": true, "message": string, "data": { "id": string | null, "emailStatus": "sent_to_admin" | "sent_but_not_saved" } }`

### `GET checkMessageStatus?id=<id>`
Respuesta: `{ "success": true, "data": { "id", "estado", "fecha", "nombre" } }`. Errores: 400 sin `id`, 404 inexistente.

## Criterios de aceptación (comportamiento actual)
- **Given** los tres campos completos **When** envía **Then** ve la confirmación con su código y el formulario se limpia.
- **Given** un envío en curso **Then** los campos y el botón se deshabilitan.
- **Given** un fallo **Then** ve el error y conserva lo escrito.
- **Given** un código válido **When** pulsa "Rastrear" **Then** ve estado y fecha.
- **Given** un código inexistente **Then** ve un mensaje de error.

## Requisitos pendientes (P0)
| Regla | Valor propuesto |
|---|---|
| `nombreCompleto` | texto, 2 a 100 caracteres |
| `email` | formato válido, máximo 254 |
| `mensaje` | texto, 10 a 2000 caracteres |
| Campos extra | se descartan |
| HTML en el correo | escapado |
| Origen permitido | `https://slinkter.github.io` y localhost en desarrollo |
| Abuso | App Check o límite por IP |

- **Given** una petición que incumple las reglas **Then** responde 400 sin enviar correo ni escribir en Firestore.
- **Given** un error interno **Then** responde 500 con mensaje genérico.

## Pruebas
Playwright intercepta `*.run.app` y `cloudfunctions.net`: nunca se envían correos reales. Mantener esa regla.
