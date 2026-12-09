# Despliegue del formulario de contacto

El formulario llama a dos Cloud Functions (`sendContactEmail` y `checkMessageStatus`), definidas en `functions/`.
Si no están desplegadas, el navegador muestra un error y el envío nunca llega al servidor.
El despliegue de `functions/` es **manual**: ningún workflow de GitHub lo hace.

> **Estado: desplegado.** Las dos funciones están activas en `slinkterdev` (`us-central1`) y verificadas extremo a extremo:
> - `sendContactEmail`: `https://sendcontactemail-4tpkbpxonq-uc.a.run.app`
> - `checkMessageStatus`: `https://checkmessagestatus-4tpkbpxonq-uc.a.run.app`
>
> Nota: `functions/` usa `npm` (ver ADR-0014) para evitar `ERR_PNPM_IGNORED_BUILDS` en Cloud Build.

Proyecto Firebase: `slinkterdev` (ver `.firebaserc`). Región: `us-central1`. Runtime: Node 22 (`functions/package.json`).

> Si `firebase` no está en el PATH, usa `pnpm dlx firebase-tools` en su lugar.

## 0. Ejecutar las pruebas del backend

Antes de desplegar, comprueba la validación, el escape HTML y el caso sin `RESEND_API_KEY`. Las pruebas no usan red:

```bash
node --test functions/test/*.test.js
```

## 1. Verificar el estado actual

```bash
firebase functions:list --project slinkterdev
```

- Deben aparecer `sendContactEmail` y `checkMessageStatus`. Si faltan, se borraron: vuelve a desplegar.
- Si aparecen con otra URL, actualiza `VITE_API_URL` y `VITE_STATUS_URL` (paso 4).

## 2. Configurar parámetros y secreto

Solo hace falta en un equipo nuevo o para cambiar valores.

```bash
# Parámetros no secretos (copia la plantilla y ajústala)
cp functions/.env.example functions/.env

# Clave de Resend (te pedirá pegarla; no la pegues en el chat)
firebase functions:secrets:set RESEND_API_KEY --project slinkterdev
```

`functions/.env` contiene `MAIL_FROM`, `ADMIN_EMAIL` (destinatario del aviso) y `SEND_CONFIRMATION`. No lo commitees: `.gitignore` ya excluye `.env`.

## 3. Desplegar

```bash
cd functions && npm ci && cd ..
firebase deploy --only functions --project slinkterdev
```

Al terminar, el comando muestra las URLs de las dos funciones.

## 4. Apuntar la portada a las URLs reales

Las URLs actuales ya están en `apps/portfolio/src/shared/config/endpoints.ts`. Solo sigue este paso si cambian.

Crea `apps/portfolio/.env.local` (no se commitea) a partir de `apps/portfolio/.env.example`:

```
VITE_API_URL=https://<url-de-sendContactEmail>
VITE_STATUS_URL=https://<url-de-checkMessageStatus>
```

Para producción (GitHub Pages), define las mismas variables como *Repository variables*
en GitHub. El paso de build de `.github/workflows/deploy.yml` ya las lee desde `vars`.

Las variables también se usan para construir la CSP de la portada (`connect-src`). Si cambian las URLs, vuelve a compilar.

## 5. Comprobar

```bash
# Preflight CORS desde el origen de producción: debe responder 204 con Access-Control-Allow-Origin
curl -i -X OPTIONS "https://<url-de-sendContactEmail>" \
  -H "Origin: https://slinkter.github.io" \
  -H "Access-Control-Request-Method: POST"

# Envío real de prueba (envía un correo real a ADMIN_EMAIL)
curl -i -X POST "https://<url-de-sendContactEmail>" \
  -H "Origin: https://slinkter.github.io" \
  -H "Content-Type: application/json" \
  -d '{"nombreCompleto":"Prueba","email":"prueba@ejemplo.com","mensaje":"Mensaje de prueba del despliegue"}'
```

Respuesta esperada: `200` con `{"success":true,"message":"Mensaje enviado correctamente","data":{"id":"...","emailStatus":"sent_to_admin","confirmationStatus":"disabled"}}`.

Una petición con datos inválidos (por ejemplo, `mensaje` vacío) debe responder `400` sin enviar correo.

## Confirmación al remitente

Está desactivada por defecto (`SEND_CONFIRMATION=false`). Un fallo en la confirmación no invalida el envío al administrador. Para activarla:
1. Verifica un dominio en Resend.
2. Pon `MAIL_FROM="Nombre <contacto@tudominio.com>"` en `functions/.env`.
3. Pon `SEND_CONFIRMATION=true` y vuelve a desplegar.
