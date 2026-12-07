# Spec 03: Panel de Administración, Inventario y Pedidos

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Propósito
Proveer un panel de gestión para **NexShop** (`/projects/nexshop/admin`) donde evaluar el CRUD completo de inventario y el cambio de estado de pedidos, manteniendo **seguridad estricta sin autoselección de rol `admin` desde el cliente** en Modo Firebase y habilitando una experiencia de evaluación segura para reclutadores en Modo Sandbox/Demo.

## Alcance FSD
- **Entities:** `entities/user` (perfil de sesión y rol de solo lectura desde servidor/claims o sesión Sandbox), `entities/product`, `entities/order`.
- **Features:** `features/auth` (login/registro Firebase sin selector de rol, o cambio de sesión Demo en Sandbox), `features/admin` (tabla de inventario, modal CRUD de productos con Zod, tabla de pedidos y actualización de estado).
- **Pages:** `pages/AdminPage` (`/projects/nexshop/admin`).

## Criterios de Aceptación (Given / When / Then)

### Escenario 1: Registro en Modo Firebase sin escalada de privilegios
- **Given** que la app opera en Modo Firebase y un visitante abre el modal de registro.
- **When** completa correo y contraseña para crear una cuenta nueva.
- **Then** la interfaz **no muestra ningún selector de rol** (`admin` / `buyer`), asigna por defecto el perfil estándar `buyer` (validado igualmente por `firestore.rules` impidiendo crear o modificar el campo `role` a `admin` desde el cliente) y nunca permite autopromocionarse a administrador.

### Escenario 2: Protección de ruta `/projects/nexshop/admin` en Modo Firebase
- **Given** que la app opera en Modo Firebase y el usuario actual no está autenticado o tiene rol `buyer`.
- **When** intenta acceder a `/projects/nexshop/admin` por navegación o URL directa.
- **Then** el guardia de ruta bloquea la vista de administración y muestra una pantalla de acceso restringido con enlace de regreso al catálogo, sin exponer datos administrativos ni mutaciones de Firestore.

### Escenario 3: Acceso de evaluación en Modo Sandbox/Demo
- **Given** que la app opera en Modo Sandbox/Demo (sin credenciales Firebase configuradas).
- **When** el reclutador o usuario pulsa `"Entrar como Admin Demo"` en el selector de entorno Sandbox o navega a `/projects/nexshop/admin`.
- **Then** se muestra un banner explícito `"Sesión Admin Sandbox (solo almacenamiento local)"` y quedan habilitadas las operaciones CRUD de inventario y gestión de pedidos sobre el store local, sin tocar ningún backend externo.

### Escenario 4: CRUD de productos con validación Zod y URLs `https://`
- **Given** un administrador autorizado en `/projects/nexshop/admin` (Firebase admin verificado o Sandbox Demo).
- **When** crea o edita un producto mediante el formulario modal.
- **Then** el esquema Zod v4 valida: `title` (3–120 caracteres), `description` (10–1000 caracteres), `price > 0`, `stock >= 0` entero, `category` válida y `thumbnail` / `images` obligatoriamente con protocolo `https://` (rechazando `http://`, `javascript:`, `data:` o URLs malformadas).
- **And** al guardar o eliminar (con diálogo de confirmación accesible), la lista del catálogo y el panel se actualizan inmediatamente vía invalidación de TanStack Query y notifican el resultado con feedback claro.

### Escenario 5: Gestión de estado de pedidos
- **Given** pedidos existentes en la pestaña de pedidos del panel de administración.
- **When** el administrador cambia el estado de una orden dentro del ciclo permitido (`confirmed` -> `processing` -> `shipped` -> `delivered` / `cancelled`).
- **Then** el repositorio valida la transición con Zod, persiste el nuevo estado (Firestore o Sandbox local) y refleja el cambio en el historial del cliente y en las métricas resumen del panel.
