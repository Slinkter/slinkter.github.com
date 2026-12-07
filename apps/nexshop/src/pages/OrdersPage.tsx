import { ClipboardList, CreditCard, MapPin, Package, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge, Card, CardBody, CardHeader, EmptyState } from "@portfolio/ui";
import {
  getOrderStatusLabel,
  getOrderStatusTone,
  useOrderStore,
} from "@/entities/order";
import { sanitizeProductImageUrl } from "@/entities/product";
import { formatCurrency, formatDateTime } from "@/shared";

export function OrdersPage() {
  const orders = useOrderStore((state) => state.orders);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-content">
          Mis pedidos
        </h1>
        <p className="text-sm text-content-muted">
          Historial persistido localmente de tus compras simuladas y seguimiento
          de estado en tiempo real.
        </p>
      </header>

      {orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-7" />}
          title="Todavía no tienes pedidos"
          description="Cuando completes una compra simulada desde el checkout, aparecerá aquí con su estado y resumen completo."
          action={
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
            >
              Explorar catálogo
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex-wrap">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-content">
                      <Package className="size-4 text-accent" aria-hidden="true" />
                      {order.id}
                    </span>
                    <Badge tone={getOrderStatusTone(order.status)}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                    <Badge tone="neutral">
                      {order.mode === "sandbox" ? "Sandbox" : "Firebase"}
                    </Badge>
                  </div>
                  <p className="text-xs text-content-muted">
                    Realizado el {formatDateTime(order.createdAt)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-content-muted">Total</p>
                  <p className="text-lg font-bold text-content tabular-nums">
                    {formatCurrency(order.total)}
                  </p>
                </div>
              </CardHeader>

              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 gap-3 rounded-control border border-line bg-surface-elevated p-3 text-xs sm:grid-cols-3">
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-content">Envío</p>
                      <p className="text-content-muted">
                        {order.shippingAddress.fullName} ·{" "}
                        {order.shippingAddress.address},{" "}
                        {order.shippingAddress.city}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <CreditCard
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-content">Pago simulado</p>
                      <p className="text-content-muted">
                        {order.paymentMethod === "card" && order.cardLast4
                          ? `Tarjeta •••• ${order.cardLast4}`
                          : "Transferencia demo"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Truck
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-content">Despacho</p>
                      <p className="text-content-muted">
                        {order.weatherDeliveryNote}
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="divide-y divide-line">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center gap-3 py-2.5 text-sm"
                    >
                      <img
                        src={sanitizeProductImageUrl(item.thumbnail)}
                        alt={item.title}
                        className="size-12 shrink-0 rounded-control object-cover bg-surface-elevated"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-content">
                          {item.title}
                        </p>
                        <p className="text-xs text-content-muted">
                          {item.quantity} × {formatCurrency(item.price)}
                        </p>
                      </div>
                      <span className="font-semibold text-content tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
