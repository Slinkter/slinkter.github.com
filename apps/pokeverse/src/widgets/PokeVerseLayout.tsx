import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Bookmark, Compass, Sparkles } from "lucide-react";
import { cn } from "@portfolio/shared";
import { AppShell, Badge, usePageFocus } from "@portfolio/ui";
import { useWeather, WeatherWidget } from "@portfolio/weather";
import { useCollectiblesStore } from "@/features/collectibles-deck";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2 py-1.5 text-xs font-medium transition-colors sm:gap-2 sm:px-3 sm:text-sm",
    isActive
      ? "bg-brand-primary text-brand-on"
      : "text-content-muted hover:bg-surface-elevated hover:text-content-main",
  );

/** Layout principal de PokeVerse con `AppShell`, `WeatherWidget` compartido y navegación SPA. */
export function PokeVerseLayout() {
  const { pathname } = useLocation();
  usePageFocus(pathname, "PokeVerse");
  const weatherState = useWeather();
  const collectionCount = useCollectiblesStore((state) => state.items.length);

  return (
    <AppShell
      brand={
        <NavLink
          to="/"
          end
          className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-content-main hover:text-brand-primary"
        >
          <span className="flex size-7 items-center justify-center rounded-control bg-brand-primary text-brand-on">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span>PokeVerse</span>
        </NavLink>
      }
      navigation={
        <div className="flex w-full flex-wrap items-center gap-1 sm:w-auto sm:flex-nowrap">
          <NavLink to="/" end className={navLinkClass}>
            <Sparkles className="size-3.5 sm:size-4" aria-hidden="true" />
            <span>Pokédex</span>
          </NavLink>
          <NavLink to="/multiverse" className={navLinkClass}>
            <Compass className="size-3.5 sm:size-4" aria-hidden="true" />
            <span>Multiverso</span>
          </NavLink>
          <NavLink to="/collection" className={navLinkClass}>
            <Bookmark className="size-3.5 sm:size-4" aria-hidden="true" />
            <span>Colección</span>
            <Badge
              tone={collectionCount > 0 ? "accent" : "neutral"}
              aria-label={`${collectionCount} coleccionables guardados`}
              className="tabular-nums"
            >
              {collectionCount}
            </Badge>
          </NavLink>
        </div>
      }
      weatherSlot={<WeatherWidget state={weatherState} />}
      footerText="PokeVerse — Pokédex & Multiverso Rick and Morty"
    >
      <Outlet context={weatherState} />
    </AppShell>
  );
}
