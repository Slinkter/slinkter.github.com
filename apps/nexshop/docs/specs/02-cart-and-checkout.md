# Spec 02: Carrito persistido, cupones y checkout simulado

> **Modo demo (ADR-0009):** la app no usa la red. El catálogo es local (`FALLBACK_PRODUCTS`), los cambios se guardan en `localStorage` y el clima es simulado.

## Propósito
Mantener el carrito entre recargas y completar una compra simulada con validación Zod v4.

## Alcance FSD
- **Entities:** `entities/order` (esquema, transiciones y `useOrderStore`, clave `nexshop-orders-v1`).
- **Features:** `features/cart` (`useCartStore`, clave `nexshop-cart-v1`, cupones y totales) y `features/checkout` (`checkoutFormSchema`, `placeSimulatedOrder`).
- **Widgets:** `CartDrawer`, dentro de `widgets/nexshop-layout`.
- **Pages:** `pages/checkout` (`/checkout`) y `pages/orders` (`/orders`).

## Criterios de aceptación (Given / When / Then)

### Escenario 1: Gestionar el carrito
- **Given** un producto con stock.
- **When** lo añade o cambia la cantidad.
- **Then** la cantidad nunca supera el stock y se guarda en `nexshop-cart-v1`; al eliminarlo se recalculan los totales.

### Escenario 2: Cupones
- **Given** un carrito con productos en `/checkout`.
- **When** aplica `WELCOME10` (10 %), `SAVE5` ($5) o `VIP20` (20 %).
- **Then** se aplica el descuento sin que el total baje de 0 y se puede quitar. Un código desconocido muestra un error.

### Escenario 3: Validación del formulario
- **Given** el pago con tarjeta simulada.
- **When** hay un número que no cumple Luhn, una fecha `MM/YY` vencida, un `CVC` que no tiene 3 o 4 dígitos o datos de envío incompletos.
- **Then** no se crea la orden y cada campo muestra su error.
- **And** nunca se guarda el número completo ni el CVC; solo `cardLast4`.

### Escenario 4: Confirmación
- **Given** un formulario válido (tarjeta o transferencia demo).
- **When** confirma el pedido.
- **Then** se crea la orden en estado `pending`, se descuenta el stock local, se vacía el carrito y la misma página `/checkout` muestra la confirmación, indicando que es una transacción simulada.

### Escenario 5: Historial
- **Given** pedidos guardados.
- **When** recarga `/projects/nexshop/orders`.
- **Then** ve el listado, o un estado vacío si no hay compras.
