# Spec 02: Carrito Persistido, Cupones y Checkout Simulado

> **Modo demo (ADR-0009):** la app no se conecta a servidores ni a servicios de terceros. Las menciones a APIs externas o Firebase describen el formato de datos original, no una conexión real.

## Propósito
Gestionar el carrito de compras persistente entre recargas y ofrecer un flujo de checkout simulado en **NexShop** con validación estricta mediante **Zod v4** (algoritmo de Luhn, expiración `MM/YY`, CVC, dirección y cupones), cálculo transparente de totales, aviso de envío según clima y generación de orden en Sandbox o Firestore.

## Alcance FSD
- **Entities:** `entities/cart` (store Zustand v5 persistido con límite por stock), `entities/order` (modelo `Order` y estados de pedido).
- **Features:** `features/cart` (drawer lateral accesible, control de cantidades) y `features/checkout` (estrategias de descuento y pago, validadores Zod, resumen financiero y confirmación).
- **Pages:** `pages/CheckoutPage` (`/projects/nexshop/checkout`), `pages/CheckoutSuccessPage` (`/projects/nexshop/checkout/success`), `pages/OrdersPage` (`/projects/nexshop/orders`).

## Criterios de Aceptación (Given / When / Then)

### Escenario 1: Agregar, modificar y eliminar artículos del carrito
- **Given** un producto con `stock > 0` en el catálogo o detalle.
- **When** el usuario pulsa `"Añadir al carrito"` o ajusta la cantidad desde el drawer del carrito.
- **Then** el estado global en Zustand actualiza la cantidad sin superar el `stock` disponible, persiste en `localStorage` bajo clave versionada (`nexshop:cart:v1`) y anuncia la actualización al lector de pantalla mediante región `aria-live="polite"`.
- **And** al reducir la cantidad a `0` o pulsar `"Eliminar"`, el producto se retira del carrito y recalcula subtotal inmediatamente.

### Escenario 2: Validación de cupones de descuento
- **Given** un carrito con al menos un producto y el campo de cupón en `/projects/nexshop/checkout`.
- **When** el usuario ingresa un código válido (`WELCOME10`: 10%, `SAVE5`: $5 fijos, `VIP20`: 20%, insensible a mayúsculas y recortando espacios) y pulsa `"Aplicar"`.
- **Then** se aplica la estrategia de descuento correspondiente sin permitir que el total resultante sea menor a `0`, mostrando la insignia del cupón aplicado y opción para quitarlo.
- **When** el usuario ingresa un código desconocido o vacío.
- **Then** el esquema Zod rechaza el cupón y muestra un mensaje de error claro asociado vía `aria-describedby` sin alterar el total.

### Escenario 3: Validación estricta del formulario de checkout simulado
- **Given** que el usuario completa el formulario de envío y selecciona pago con tarjeta simulada en `/projects/nexshop/checkout`.
- **When** introduce un número de tarjeta que no supera el algoritmo de **Luhn**, una fecha `MM/YY` expirada o mal formada, un `CVC` fuera de 3–4 dígitos o campos de envío incompletos.
- **Then** Zod v4 bloquea el envío del formulario, resalta los campos inválidos con `aria-invalid="true"` y describe el error específico en español en cada campo.
- **And** nunca se almacenan ni persisten el número completo de tarjeta ni el CVC en `localStorage`, `sessionStorage` ni Firestore (solo últimos 4 dígitos enmascarados en la orden de demostración).

### Escenario 4: Confirmación de compra en Modo Sandbox y Modo Firebase
- **Given** un formulario de checkout válido y un carrito no vacío.
- **When** el usuario confirma el pedido simulado (tarjeta válida o método alternativo demo).
- **Then** se crea la orden con ID único, desglose (`subtotal`, `discount`, `shippingCost`, `total`), fecha, estado `"confirmed"` e ítems; se descuenta el stock en el repositorio activo (estado local Sandbox o transacción/actualización en Firestore), se vacía el carrito y se redirige a `/projects/nexshop/checkout/success`.
- **And** un aviso visible indica claramente que se trata de una **transacción simulada de demostración** sin cobro real.

### Escenario 5: Historial de pedidos y recarga de ruta
- **Given** que el usuario ha realizado uno o más pedidos (en Sandbox o autenticado en Firebase).
- **When** navega a `/projects/nexshop/orders` y recarga la página (`F5`).
- **Then** la app restaura la ruta SPA correctamente y muestra el listado de pedidos del usuario ordenados del más reciente al más antiguo, con estado vacío accionable si aún no hay compras.
