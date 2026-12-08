# ADR-0001: Repositorio Dual Intercambiable (Sandbox/DummyJSON + Firebase Opcional)

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Contexto
**NexShop** unifica lo mejor de `myprojectapi12` (e-commerce con Firebase Auth/Firestore) y `myprojectapi10` (catálogo público tipo FakeStore). Durante la auditoría de Fase 0 se identificó que las aplicaciones dependientes de credenciales Firebase privadas fallan o quedan bloqueadas para reclutadores y en builds estáticos de CI/GitHub Pages cuando no existen variables `VITE_FIREBASE_*`.

Al mismo tiempo, queremos conservar la capacidad de operar contra Firebase real (Firestore + Auth) cuando un entorno proporcione credenciales válidas, manteniendo un único código de dominio y presentación desacoplado de la fuente de datos.

## Decisión
Implementar un **patrón Repositorio con Adaptadores Intercambiables** seleccionado en tiempo de arranque según la validación Zod de las variables `VITE_FIREBASE_*`:

1. **Detección segura de entorno (`shared/config/env.ts`):**
   - Valida con Zod v4 (`jitless`) si todas las claves `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID` están definidas y no vacías.
   - Si falta cualquiera o no cumple formato, activa **`mode: "sandbox"`** sin inicializar el SDK de Firebase ni emitir errores fatales.

2. **Contratos únicos de repositorio (`entities/*/model`):**
   - `CatalogRepository`: `listProducts`, `getProductById`, `listCategories`, `createProduct`, `updateProduct`, `deleteProduct`.
   - `OrderRepository`: `listOrders`, `createOrder`, `updateOrderStatus`.
   - `AuthRepository`: `getSession`, `signIn`, `signUp`, `signOut`, `subscribeAuth`.

3. **Adaptador Sandbox/Demo (`mode: "sandbox"`):**
   - **Lectura inicial de catálogo:** consulta `https://dummyjson.com/products` y `/products/categories`, validando cada payload con esquemas Zod v4.
   - **Fallback automático:** ante fallo de red, timeout o esquema inválido en DummyJSON, conmuta transparentemente a `https://fakestoreapi.com/products` adaptando sus campos al modelo `Product`.
   - **Persistencia local:** superpone mutaciones CRUD de inventario, pedidos creados en checkout y sesión demo (`buyer` / `admin` solo en Sandbox) en memoria + `localStorage` versionado (`nexshop:sandbox:*`), permitiendo a cualquier reclutador probar el flujo completo sin claves.

4. **Adaptador Firebase (`mode: "firebase"`):**
   - Usa Firestore (`products`, `orders`, `users`) y Firebase Auth con validación Zod en lectura/escritura y reglas estrictas `firestore.rules`.

## Consecuencias
- **Positivas:**
  - Demo 100% funcional desde el primer segundo en GitHub Pages y entornos locales sin `.env`.
  - Pruebas unitarias e integración deterministas con MSW sobre contratos únicos.
  - Cero acoplamiento de `pages/` o `features/` a Firebase o DummyJSON directamente.
- **Negativas:**
  - Requiere mantener paridad de comportamiento entre el adaptador Sandbox y el adaptador Firebase mediante pruebas de contrato compartidas.
