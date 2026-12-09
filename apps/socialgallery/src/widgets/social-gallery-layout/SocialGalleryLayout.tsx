import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Heart, Images, Sparkles, Users } from "lucide-react";
import { cn } from "@portfolio/shared";
import { AppShell, Badge, usePageFocus } from "@portfolio/ui";
import { WeatherWidget } from "@portfolio/weather";
import {
  selectFavoritesCount,
  useFavoritesStore,
} from "@/features/gallery-favorites";

/** Props de `SocialGalleryLayout`. */
export interface SocialGalleryLayoutProps {
  children: ReactNode;
}

const navLinkClass = (isActive: boolean): string =>
  cn(
    "inline-flex min-h-10 items-center gap-1.5 rounded-control px-3 py-1.5 text-sm font-medium motion-safe:transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated",
    isActive
      ? "bg-brand-primary text-brand-on"
      : "text-content-muted hover:bg-surface-elevated hover:text-content-main",
  );

/**
 * Layout principal de SocialGallery sobre `AppShell`, integrando el widget del clima
 * del visitante y navegación con contador reactivo de favoritos.
 */
export function SocialGalleryLayout({ children }: SocialGalleryLayoutProps) {
  const favoritesCount = useFavoritesStore(selectFavoritesCount);
  const { pathname } = useLocation();
  usePageFocus(pathname, "SocialGallery");
  const isDirectoryRoute =
    pathname === "/" ||
    pathname.startsWith("/person/") ||
    pathname.startsWith("/people/");

  return (
    <AppShell
      brand={
        <span className="inline-flex items-center gap-2 font-display text-base tracking-tight text-content-main">
          <span className="flex size-8 items-center justify-center rounded-control bg-brand-primary text-brand-on">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span>SocialGallery</span>
        </span>
      }
      navigation={
        <>
          <NavLink
            to="/"
            end
            aria-current={isDirectoryRoute ? "page" : undefined}
            className={() => navLinkClass(isDirectoryRoute)}
          >
            <Users className="size-4" aria-hidden="true" />
            <span>Directorio</span>
          </NavLink>

          <NavLink
            to="/gallery"
            className={({ isActive }) => navLinkClass(isActive)}
          >
            <Images className="size-4" aria-hidden="true" />
            <span>Galería</span>
          </NavLink>

          <NavLink
            to="/favorites"
            className={({ isActive }) => navLinkClass(isActive)}
          >
            <Heart className="size-4" aria-hidden="true" />
            <span>Favoritos</span>
            <Badge
              tone={favoritesCount > 0 ? "accent" : "neutral"}
              aria-label={`${favoritesCount} favoritos guardados`}
              className="ml-0.5 tabular-nums"
            >
              {favoritesCount}
            </Badge>
          </NavLink>
        </>
      }
      weatherSlot={<WeatherWidget />}
      footerText="SocialGallery — Directorio Social, Carrusel & Galería · Portafolio Frontend"
    >
      {children}
    </AppShell>
  );
}
