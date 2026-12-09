import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Input } from "@portfolio/ui";
import { sanitizeProductImageUrl } from "@/entities/product";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  useCartStore,
} from "@/features/cart";
import { formatCurrency } from "@/shared";

export function CartDrawer() {
  const navigate = useNavigate();
  const titleId = useId();
  const couponInputId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const isDrawerOpen = useCartStore((state) => state.isDrawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | undefined>(undefined);

  const totals = calculateCartTotals(items, couponCode);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      // Foco atrapado dentro del diálogo mientras está abierto (WCAG 2.4.3)
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) {
    return null;
  }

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

  const handleProceedToCheckout = () => {
    closeDrawer();
    void navigate("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-surface-base/75 backdrop-blur-xs"
        aria-hidden="true"
        onClick={closeDrawer}
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-separator bg-surface-elevated text-content-main shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-separator px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-brand-primary" aria-hidden="true" />
            <h2 id={titleId} className="font-display text-lg font-bold">
              Tu carrito ({totals.itemCount})
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Cerrar carrito"
            className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-control text-content-main transition-colors hover:bg-surface-elevated"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-separator bg-surface-elevated px-5 py-3">
          <div className="flex items-center justify-between gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-content-main">
              <Truck className="size-4 text-brand-primary" aria-hidden="true" />
              {totals.hasFreeShipping
                ? "¡Tienes envío gratis desbloqueado!"
                : `Te faltan ${formatCurrency(totals.freeShippingRemaining)} para envío gratis`}
            </span>
            <span className="tabular-nums text-content-muted">
              Meta {formatCurrency(FREE_SHIPPING_THRESHOLD)}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progreso para envío gratis"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={totals.freeShippingProgress}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-separator"
          >
            <div
              className={
                totals.hasFreeShipping
                  ? "h-full bg-success transition-all"
                  : "h-full bg-brand-primary transition-all"
              }
              style={{ width: `${totals.freeShippingProgress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 rounded-full bg-surface-elevated p-4 text-content-muted">
                <ShoppingBag className="size-7" aria-hidden="true" />
              </div>
              <p className="text-base font-semibold text-content-main">
                Tu carrito está vacío
              </p>
              <p className="mt-1 max-w-xs text-sm text-content-muted">
                Explora el catálogo y añade tus productos favoritos para simular tu
                compra.
              </p>
              <Button variant="secondary" size="sm" onClick={closeDrawer} className="mt-4">
                Seguir explorando
              </Button>
            </div>
          ) : (
            <ul className="space-y-4" aria-label="Productos en el carrito">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-3 rounded-card border border-separator bg-surface-elevated/50 p-3"
                >
                  <img
                    src={sanitizeProductImageUrl(item.thumbnail)}
                    alt={item.title}
                    className="size-16 shrink-0 rounded-control object-cover bg-surface-elevated"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-semibold text-content-main">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Eliminar ${item.title} del carrito`}
                        className="inline-flex min-h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-control text-content-muted transition-colors hover:bg-surface-elevated hover:text-danger-content"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-content-main tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>

                      <div className="inline-flex items-center gap-1 rounded-control border border-separator bg-surface-elevated p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label={`Disminuir cantidad de ${item.title}`}
                          className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-control text-content-main hover:bg-surface-elevated"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="min-w-6 text-center text-xs font-semibold tabular-nums"
                          aria-label={`Cantidad: ${item.quantity}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          aria-label={`Aumentar cantidad de ${item.title}`}
                          className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-control text-content-main hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-content-muted">
                      Stock máximo: {item.stock}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-separator bg-surface-elevated px-5 py-4">
            <form onSubmit={handleApplyCoupon} className="space-y-2" noValidate>
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <Input
                    id={couponInputId}
                    label="Cupón de descuento"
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
                    Quitar cupón
                  </button>
                </div>
              )}
            </form>

            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-content-muted">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatCurrency(totals.subtotal)}</dd>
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
                <dd className="tabular-nums">{formatCurrency(totals.total)}</dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="w-full"
              onClick={handleProceedToCheckout}
            >
              Ir al checkout
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
