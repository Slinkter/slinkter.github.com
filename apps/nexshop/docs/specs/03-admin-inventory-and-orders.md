# Spec 03: Panel de administración, inventario y pedidos

> **Modo demo (ADR-0009):** la app no usa la red. El catálogo es local (`FALLBACK_PRODUCTS`), los cambios se guardan en `localStorage` y el clima es simulado.

## Propósito
Probar la gestión de inventario y pedidos en `/projects/nexshop/admin`. No hay cuentas, roles ni control de acceso.

## Alcance FSD
- **Entities:** `entities/product` y `entities/order`.
- **Features:** `features/admin-inventory` (`createAdminProduct`, `updateAdminProduct`, `deleteAdminProduct`, `toggleAdminProductActive`, `transitionAdminOrderStatus`, `getAdminDashboardMetrics`, `ADMIN_DEMO_NOTICE`).
- **Pages:** `pages/admin`.

## Criterios de aceptación (Given / When / Then)

### Escenario 1: Aviso de demo
- **Given** un visitante.
- **When** abre `/admin`.
- **Then** ve el aviso `"Modo Demo Sandbox activo"`: los cambios quedan solo en su navegador.

### Escenario 2: CRUD de productos
- **Given** el panel de inventario.
- **When** crea o edita un producto.
- **Then** se valida con `productInputSchema`: título de 3 a 120 caracteres, descripción de 10 a 1000, precio mayor a 0, stock entero no negativo, categoría obligatoria e imagen local (`data:image/svg+xml`). Sin imagen se genera una con `demoImage`.
- **And** el borrado pide confirmación y el catálogo se actualiza.

### Escenario 3: Estado de pedidos
- **Given** pedidos existentes.
- **When** cambia el estado.
- **Then** solo se permiten estas transiciones: `pending` -> `confirmed` / `cancelled`, `confirmed` -> `shipped` / `cancelled` y `shipped` -> `delivered`.
