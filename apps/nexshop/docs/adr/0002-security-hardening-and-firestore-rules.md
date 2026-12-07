# ADR-0002: Endurecimiento de Seguridad, Eliminación de Escalada de Rol y `firestore.rules`

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Contexto
En la auditoría de Fase 0 sobre `apps/nexcommerce` y `myprojectapi12` se detectaron vulnerabilidades críticas de seguridad que impiden publicar la aplicación como proyecto de portafolio profesional:
1. **Escalada de privilegios desde el cliente:** `LoginModal.tsx` permitía al usuario elegir `role: "admin" | "buyer"` al registrarse y `AuthProvider.tsx` escribía directamente `role` en `users/{uid}` en Firestore (incluso suprimiendo la advertencia `firebase-client-owned-authz-field`).
2. **Ausencia de reglas de seguridad versionadas:** no existía archivo `firestore.rules` auditado dentro del repositorio para garantizar autorización del lado de Firestore.
3. **Validación insuficiente de URLs e inputs externos:** los formularios de producto aceptaban cadenas arbitrarias en `thumbnail`/`images` sin restringir protocolo `https://`, y las respuestas de APIs externas no pasaban por validación Zod v4.

## Decisión
Aplicar defensa en profundidad en cliente y reglas de base de datos:

1. **Eliminación total de autoselección de rol `admin` en cliente:**
   - En Modo Firebase, el formulario de registro solo solicita correo y contraseña y nunca acepta ni envía un campo `role` privilegiado.
   - Al crear el perfil de usuario en `users/{uid}`, el cliente únicamente escribe campos básicos (`uid`, `email`, `createdAt`) con rol fijo `"buyer"` o delegando la promoción administrativa exclusivamente a Custom Claims / consola administrativa fuera del cliente.
   - El rol `"admin"` únicamente se lee de forma verificada (nunca editable por el propio usuario).

2. **Archivo `firestore.rules` versionado en `apps/nexshop/firestore.rules`:**
   - Lectura pública controlada únicamente de `products` (con validación de estructura y tipos en escritura solo para administradores verificados).
   - Colección `users/{uid}`: lectura/creación limitada al propio `request.auth.uid`, prohibiendo explícitamente establecer `role == 'admin'` o modificar `role` / `isSuspended` en creación o actualización por el propio usuario.
   - Colección `orders/{orderId}`: creación autenticada vinculada a `request.resource.data.userId == request.auth.uid` y montos positivos; lectura/listado restringido al dueño o `admin`; actualización de `status` exclusiva de `admin`.
   - Regla catch-all por defecto: `allow read, write: if false;`.

3. **Validación Zod v4 (`jitless`) y sanitización de URLs:**
   - Todas las URLs de imágenes (`thumbnail`, `images[]`) deben pasar un refinamiento Zod estricto (`new URL(val).protocol === "https:"`), bloqueando `javascript:`, `data:`, `http:` y rutas relativas inseguras.
   - Los datos de DummyJSON, FakeStore, cupones, formulario CRUD de productos y checkout (Luhn, `MM/YY`, `CVC`) se validan con esquemas Zod v4 antes de entrar al dominio o renderizarse.
   - Los datos sensibles simulados de tarjeta (PAN completo y CVC) nunca se almacenan ni registran en logs o storage; solo se conserva la máscara `•••• 1234` si aplica.

## Consecuencias
- **Positivas:**
  - Elimina la escalada de privilegios cliente->admin detectada en Fase 0.
  - Proporciona reglas `firestore.rules` reproducibles, auditables y listas para despliegue Firebase.
  - Protege contra XSS por esquemas de URL inseguros y contra payloads corruptos de APIs externas.
- **Negativas:**
  - En Modo Firebase real, la creación de un usuario `admin` requiere asignación externa (Firebase Console o Admin SDK / Custom Claims), por lo que la evaluación pública sin claves se canaliza vía Modo Sandbox/Demo documentado.
