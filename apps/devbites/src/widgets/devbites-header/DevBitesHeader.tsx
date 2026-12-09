import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CakeSlice, Heart, Home, UserCheck } from "lucide-react";
import { AppShell, Badge, usePageFocus } from "@portfolio/ui";
import { WeatherWidget, type VisitorWeatherState } from "@portfolio/weather";
import { useRecommendationsStore } from "@/features/recommendations";

/** Props de `DevBitesHeader`. */
export interface DevBitesHeaderProps {
  weatherState: VisitorWeatherState;
  children: ReactNode;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-10 items-center gap-2 rounded-control px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-brand-primary text-brand-on"
      : "text-content-muted hover:bg-surface-elevated hover:text-content-main"
  }`;

/** Layout principal de DevBites integrado con `AppShell`, contador reactivo de favoritos y `WeatherWidget`. */
export function DevBitesHeader({
  weatherState,
  children,
}: DevBitesHeaderProps) {
  const { pathname } = useLocation();
  usePageFocus(pathname, "DevBites");
  const favoritesCount = useRecommendationsStore(
    (state) => state.favorites.length,
  );
  const activeDeveloper = useRecommendationsStore(
    (state) => state.activeDeveloper,
  );

  return (
    <AppShell
      brand={
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-base font-bold text-content-main"
        >
          <span
            className="flex size-8 items-center justify-center rounded-control bg-brand-primary text-brand-on"
            aria-hidden="true"
          >
            <CakeSlice className="size-4" />
          </span>
          <span>DevBites</span>
        </Link>
      }
      navigation={
        <>
          <NavLink to="/" end className={navLinkClass}>
            <Home className="size-4" aria-hidden="true" />
            <span>Inicio</span>
          </NavLink>
          <NavLink
            to="/favorites"
            className={navLinkClass}
            aria-label={`Favoritos: ${favoritesCount} recetas guardadas`}
          >
            <Heart className="size-4" aria-hidden="true" />
            <span>Favoritos</span>
            <Badge tone={favoritesCount > 0 ? "accent" : "neutral"}>
              {favoritesCount}
            </Badge>
          </NavLink>
        </>
      }
      actions={
        activeDeveloper ? (
          <Link
            to={`/dev/${encodeURIComponent(activeDeveloper.login)}`}
            className="hidden items-center gap-1.5 rounded-full border border-separator bg-surface-elevated px-2.5 py-1 text-xs font-medium text-content-main transition-colors hover:bg-surface-section md:inline-flex"
            aria-label={`Desarrollador activo: @${activeDeveloper.login}`}
          >
            <UserCheck className="size-3.5 text-brand-primary" aria-hidden="true" />
            <span>@{activeDeveloper.login}</span>
          </Link>
        ) : undefined
      }
      weatherSlot={<WeatherWidget state={weatherState} />}
      footerText="DevBites — Perfiles GitHub & Postres según el Clima · Portafolio Frontend"
    >
      {children}
    </AppShell>
  );
}
