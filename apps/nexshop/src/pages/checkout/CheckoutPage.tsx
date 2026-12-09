import { useId, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldAlert,
  Tag,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { WeatherSnapshot } from "@portfolio/weather";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Input,
} from "@portfolio/ui";
import {
  getOrderStatusLabel,
  getOrderStatusTone,
  type Order,
} from "@/entities/order";
import { productQueryKeys, sanitizeProductImageUrl } from "@/entities/product";
import { calculateCartTotals, useCartStore } from "@/features/cart";
import {
  placeSimulatedOrder,
  type CheckoutFieldErrors,
  type CheckoutFormValues,
} from "@/features/checkout";
import { getWeatherMerchandising } from "@/features/weather-merchandising";
import { formatCurrency, formatDateTime } from "@/shared";

export interface CheckoutPageProps {
  weather: WeatherSnapshot | undefined;
}

const INITIAL_FORM: CheckoutFormValues = {
  fullName: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
  paymentMethod: "card",
  cardHolder: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
};

/** Formulario de compra simulada con cupón y resumen. */
export function CheckoutPage({ weather }: CheckoutPageProps) {
  const queryClient = useQueryClient();
  const baseId = useId();

  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);
  const clearCart = useCartStore((state) => state.clearCart);

  const [form, setForm] = useState<CheckoutFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | undefined>(undefined);

  const totals = calculateCartTotals(items, couponCode);
  const { shippingNotice } = getWeatherMerchandising(weather);

  const updateField = <K extends keyof CheckoutFormValues>(
    field: K,
    value: CheckoutFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleApplyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = applyCoupon(couponInput);
    if (!result.ok) {
      setCouponError(result.error);
      return;
    }
    setCouponError(undefined);
    setCouponInput("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await placeSimulatedOrder({
        form,
        items: items.map((item) => ({
          productId: item.productId,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          thumbnail: item.thumbnail,
        })),
        subtotal: totals.subtotal,
        discount: totals.discount,
        couponCode,
        shippingCost: totals.shippingCost,
        total: totals.total,
        weatherDeliveryNote: `${shippingNotice.title} (${shippingNotice.estimatedWindow})`,
      });

      if (!result.ok) {
        setErrors(result.errors);
        return;
      }

      clearCart();
      setForm(INITIAL_FORM);
      setCompletedOrder(result.order);
      await queryClient.invalidateQueries({ queryKey: productQueryKeys.all });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 rounded-full bg-success/15 p-3 text-success">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </div>
            <Badge tone="warning" className="mb-2">
              Transacción simulada de demostración
            </Badge>
            <h1 className="font-display text-2xl font-bold text-content-main">
              ¡Pedido registrado con éxito!
            </h1>
            <p className="mt-1 text-sm text-content-muted">
              Orden{" "}
              <strong className="font-semibold text-content-main">
                {completedOrder.id}
              </strong>{" "}
              · {formatDateTime(completedOrder.createdAt)}
            </p>
          </div>

          <div className="mt-6 space-y-3 rounded-control border border-separator bg-surface-elevated p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-content-muted">Estado actual</span>
              <Badge tone={getOrderStatusTone(completedOrder.status)}>
                {getOrderStatusLabel(completedOrder.status)}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-content-muted">Método de pago</span>
              <span className="font-medium text-content-main">
                {completedOrder.paymentMethod === "card" &&
                completedOrder.cardLast4
                  ? `Tarjeta simulada •••• ${completedOrder.cardLast4}`
                  : "Transferencia demo"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-content-muted">Envío climático</span>
              <span className="text-right font-medium text-content-main">
                {completedOrder.weatherDeliveryNote}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-separator pt-3 text-base font-bold text-content-main">
              <span>Total simulado</span>
              <span className="tabular-nums">
                {formatCurrency(completedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
            >
              Ver mis pedidos
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-separator bg-surface-section px-4 py-2 text-sm font-medium text-content-main hover:bg-separator"
            >
              Volver al catálogo
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-8">
        <EmptyState
          title="Tu carrito está vacío"
          description="Añade al menos un producto del catálogo para completar el checkout simulado."
          action={
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
            >
              Ir al catálogo
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-content-main">
          Checkout simulado
        </h1>
        <p className="text-sm text-content-muted">
          Validación en tiempo real con Zod v4 (Luhn, expiración MM/YY y CVC).
          Nunca persistimos números de tarjeta ni códigos de seguridad.
        </p>
      </header>

      <div
        role="status"
        className={
          shippingNotice.severity === "warning"
            ? "flex items-start gap-3 rounded-card border border-separator bg-warning/15 p-4 text-sm text-content-main"
            : shippingNotice.severity === "success"
              ? "flex items-start gap-3 rounded-card border border-separator bg-success/10 p-4 text-sm text-content-main"
              : "flex items-start gap-3 rounded-card border border-separator bg-surface-elevated p-4 text-sm text-content-main"
        }
      >
        {shippingNotice.hasDelayRisk ? (
          <AlertTriangle
            className="mt-0.5 size-5 shrink-0 text-warning"
            aria-hidden="true"
          />
        ) : (
          <Truck
            className="mt-0.5 size-5 shrink-0 text-brand-primary"
            aria-hidden="true"
          />
        )}
        <div>
          <p className="font-semibold text-content-main">{shippingNotice.title}</p>
          <p className="mt-0.5 text-content-muted">{shippingNotice.message}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          className="space-y-6 lg:col-span-7"
        >
          {errors.form && (
            <div
              role="alert"
              className="rounded-control border border-line-danger bg-surface-elevated p-3 text-sm font-medium text-danger-content"
            >
              {errors.form}
            </div>
          )}

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-content-main">
                1. Datos de envío
              </h2>
            </CardHeader>
            <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  id={`${baseId}-fullName`}
                  label="Nombre completo"
                  autoComplete="name"
                  placeholder="Ej. Ana Torres"
                  value={form.fullName}
                  onChange={(event) =>
                    updateField("fullName", event.target.value)
                  }
                  error={errors.fullName}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  id={`${baseId}-email`}
                  type="email"
                  label="Correo electrónico"
                  autoComplete="email"
                  placeholder="ana@ejemplo.com"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  error={errors.email}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  id={`${baseId}-address`}
                  label="Dirección de entrega"
                  autoComplete="street-address"
                  placeholder="Av. Larco 450, Dpto. 302"
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  error={errors.address}
                />
              </div>

              <Input
                id={`${baseId}-city`}
                label="Ciudad"
                autoComplete="address-level2"
                placeholder="Lima"
                value={form.city}
                onChange={(event) => updateField("city", event.target.value)}
                error={errors.city}
              />

              <Input
                id={`${baseId}-postalCode`}
                label="Código postal"
                autoComplete="postal-code"
                placeholder="15074"
                value={form.postalCode}
                onChange={(event) =>
                  updateField("postalCode", event.target.value)
                }
                error={errors.postalCode}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-content-main">
                2. Pago simulado
              </h2>
              <Badge tone="warning">Sin cobro real</Badge>
            </CardHeader>
            <CardBody className="space-y-4">
              <div
                role="radiogroup"
                aria-label="Método de pago simulado"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={form.paymentMethod === "card"}
                  onClick={() => updateField("paymentMethod", "card")}
                  className={
                    form.paymentMethod === "card"
                      ? "flex cursor-pointer items-center gap-2.5 rounded-control border-2 border-brand-primary bg-surface-elevated p-3 text-left text-sm font-semibold text-content-main"
                      : "flex cursor-pointer items-center gap-2.5 rounded-control border border-separator bg-surface-elevated p-3 text-left text-sm font-medium text-content-muted hover:bg-surface-elevated"
                  }
                >
                  <CreditCard className="size-4 text-brand-primary" aria-hidden="true" />
                  <span>Tarjeta simulada (Luhn)</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={form.paymentMethod === "demo-transfer"}
                  onClick={() => updateField("paymentMethod", "demo-transfer")}
                  className={
                    form.paymentMethod === "demo-transfer"
                      ? "flex cursor-pointer items-center gap-2.5 rounded-control border-2 border-brand-primary bg-surface-elevated p-3 text-left text-sm font-semibold text-content-main"
                      : "flex cursor-pointer items-center gap-2.5 rounded-control border border-separator bg-surface-elevated p-3 text-left text-sm font-medium text-content-muted hover:bg-surface-elevated"
                  }
                >
                  <Landmark className="size-4 text-brand-primary" aria-hidden="true" />
                  <span>Transferencia demo</span>
                </button>
              </div>

              {form.paymentMethod === "card" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      id={`${baseId}-cardHolder`}
                      label="Nombre en la tarjeta"
                      placeholder="ANA TORRES"
                      value={form.cardHolder ?? ""}
                      onChange={(event) =>
                        updateField("cardHolder", event.target.value)
                      }
                      error={errors.cardHolder}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Input
                      id={`${baseId}-cardNumber`}
                      label="Número de tarjeta de prueba"
                      inputMode="numeric"
                      placeholder="4532 0151 1283 0366"
                      hint="Usa un número de prueba válido según Luhn; solo guardamos los últimos 4 dígitos."
                      value={form.cardNumber ?? ""}
                      onChange={(event) =>
                        updateField("cardNumber", event.target.value)
                      }
                      error={errors.cardNumber}
                    />
                  </div>

                  <Input
                    id={`${baseId}-cardExpiry`}
                    label="Expiración (MM/YY)"
                    placeholder="12/29"
                    value={form.cardExpiry ?? ""}
                    onChange={(event) =>
                      updateField("cardExpiry", event.target.value)
                    }
                    error={errors.cardExpiry}
                  />

                  <Input
                    id={`${baseId}-cardCvc`}
                    label="CVC"
                    inputMode="numeric"
                    placeholder="123"
                    value={form.cardCvc ?? ""}
                    onChange={(event) =>
                      updateField("cardCvc", event.target.value)
                    }
                    error={errors.cardCvc}
                  />
                </div>
              ) : (
                <p className="rounded-control border border-separator bg-surface-elevated p-3 text-xs text-content-muted">
                  La transferencia demo registra la orden inmediatamente en el
                  historial local sin solicitar datos de tarjeta.
                </p>
              )}

              <div className="flex items-start gap-2 rounded-control border border-separator bg-surface-elevated p-3 text-xs text-content-muted">
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <span>
                  Demo educativa: no ingreses credenciales bancarias reales.
                  NexShop jamás guarda el PAN completo ni el CVC en storage ni
                  Firestore.
                </span>
              </div>
            </CardBody>
          </Card>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting
              ? "Procesando pedido simulado..."
              : `Confirmar pedido simulado (${formatCurrency(totals.total)})`}
          </Button>
        </form>

        <aside className="space-y-4 lg:col-span-5" aria-label="Resumen del pedido">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-content-main">
                Resumen ({totals.itemCount})
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3 text-sm"
                  >
                    <img
                      src={sanitizeProductImageUrl(item.thumbnail)}
                      alt={item.title}
                      className="size-12 shrink-0 rounded-control object-cover bg-surface-elevated"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-content-main">
                        {item.title}
                      </p>
                      <p className="text-xs text-content-muted">
                        Cant. {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                    <span className="font-semibold text-content-main tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <form
                onSubmit={handleApplyCoupon}
                noValidate
                className="space-y-2 border-t border-separator pt-4"
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      id={`${baseId}-coupon`}
                      label="Cupón"
                      placeholder="WELCOME10, SAVE5 o VIP20"
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value);
                        if (couponError) setCouponError(undefined);
                      }}
                      error={couponError}
                    />
                  </div>
                  <Button type="submit" variant="secondary" className="mt-6.5">
                    Aplicar
                  </Button>
                </div>

                {couponCode && (
                  <div className="flex items-center justify-between gap-2 rounded-control border border-separator bg-surface-elevated px-3 py-2 text-xs">
                    <Badge tone="success">
                      <Tag className="size-3" aria-hidden="true" />
                      {couponCode}
                    </Badge>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="cursor-pointer font-medium text-danger-content hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </form>

              <dl className="space-y-2 border-t border-separator pt-4 text-sm">
                <div className="flex justify-between text-content-muted">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(totals.subtotal)}
                  </dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between font-medium text-brand-primary">
                    <dt>Descuento</dt>
                    <dd className="tabular-nums">
                      -{formatCurrency(totals.discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between text-content-muted">
                  <dt>Envío</dt>
                  <dd className="tabular-nums">
                    {totals.hasFreeShipping
                      ? "Gratis"
                      : formatCurrency(totals.shippingCost)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-separator pt-2 text-base font-bold text-content-main">
                  <dt>Total</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(totals.total)}
                  </dd>
                </div>
              </dl>
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
