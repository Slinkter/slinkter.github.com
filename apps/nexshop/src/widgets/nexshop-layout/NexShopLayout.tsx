import type { ReactNode } from "react";
import {
  ClipboardList,
  ShieldCheck,
  ShoppingCart,
  Store,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@portfolio/shared";
import { AppShell, Badge, Button, usePageFocus } from "@portfolio/ui";
import { WeatherWidget, type VisitorWeatherState } from "@portfolio/weather";
import { calculateCartTotals, useCartStore } from "@/features/cart";
import { CartDrawer } from "./CartDrawer";

/** Props de `NexShopLayout`. */
export interface NexShopLayoutProps {
  weatherState: VisitorWeatherState;
  children: ReactNode;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "inline-flex min-h-10 items-center gap-1.5 rounded-control px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-brand-primary text-brand-on"
      : "text-content-muted hover:bg-surface-elevated hover:text-content-main",
  );

/** Marco común de la tienda: cabecera, clima y carrito. */
export function NexShopLayout({ weatherState, children }: NexShopLayoutProps) {
  const { pathname } = useLocation();
  usePageFocus(pathname, "NexShop");
  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const openDrawer = useCartStore((state) => state.openDrawer);
  const lastAnnouncement = useCartStore((state) => state.lastAnnouncement);

  const { itemCount } = calculateCartTotals(items, couponCode);

  return (
    <>
      <AppShell
        brand={
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-control bg-brand-primary text-brand-on">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-content-main">
              NexShop
            </span>
            <Badge tone="warning" className="hidden sm:inline-flex">
              Modo Demo (Sandbox)
            </Badge>
          </div>
        }
        navigation={
          <>
            <NavLink to="/" end className={navLinkClass}>
              <Store className="size-4" aria-hidden="true" />
              <span>Catálogo</span>
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              <ClipboardList className="size-4" aria-hidden="true" />
              <span>Pedidos</span>
            </NavLink>
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="size-4" aria-hidden="true" />
              <span>Admin</span>
            </NavLink>
          </>
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={openDrawer}
            aria-label={`Abrir carrito de compras (${itemCount} artículos)`}
            className="relative"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Carrito</span>
            <Badge
              tone={itemCount > 0 ? "accent" : "neutral"}
              className="tabular-nums"
            >
              {itemCount}
            </Badge>
          </Button>
        }
        weatherSlot={<WeatherWidget state={weatherState} />}
        footerText="NexShop · E-Commerce & Gestión Admin — Portafolio Frontend"
      >
        {children}
      </AppShell>

      <CartDrawer />

      <div role="status" aria-live="polite" className="sr-only">
        {lastAnnouncement}
      </div>
    </>
  );
}
