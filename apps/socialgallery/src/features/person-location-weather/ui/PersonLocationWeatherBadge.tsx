import { useEffect, useState } from "react";
import {
  AlertCircle,
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
  Wind,
} from "lucide-react";
import { cn } from "@portfolio/shared";
import { Skeleton } from "@portfolio/ui";
import {
  useLocationWeather,
  type WeatherCondition,
} from "@portfolio/weather";
import { resolvePersonLocation, type Person } from "@/entities/person";
import { formatLocalClock } from "@/shared";

/** Props de `PersonLocationWeatherBadge`. */
export interface PersonLocationWeatherBadgeProps {
  person: Person;
  compact?: boolean;
  className?: string;
}

const CLOCK_TICK_MS = 60_000;

function ConditionIcon({
  condition,
  isDay,
  className,
}: {
  condition: WeatherCondition;
  isDay: boolean;
  className?: string;
}) {
  const iconClass = cn("size-4 shrink-0 text-brand-primary", className);

  switch (condition) {
    case "clear":
      return isDay ? (
        <Sun className={iconClass} aria-hidden="true" />
      ) : (
        <Moon className={iconClass} aria-hidden="true" />
      );
    case "cloudy":
      return isDay ? (
        <CloudSun className={iconClass} aria-hidden="true" />
      ) : (
        <Cloud className={iconClass} aria-hidden="true" />
      );
    case "rain":
      return <CloudRain className={iconClass} aria-hidden="true" />;
    case "storm":
      return <CloudLightning className={iconClass} aria-hidden="true" />;
    case "snow":
      return <CloudSnow className={iconClass} aria-hidden="true" />;
    case "fog":
      return <CloudFog className={iconClass} aria-hidden="true" />;
    case "wind":
      return <Wind className={iconClass} aria-hidden="true" />;
  }
}

/**
 * Muestra la ubicación de una persona junto con su hora local en vivo, temperatura
 * y condición climática usando `@portfolio/weather`.
 * Nunca bloquea el resto del perfil si Open-Meteo falla o si las coordenadas están fuera de rango.
 */
export function PersonLocationWeatherBadge({
  person,
  compact = false,
  className,
}: PersonLocationWeatherBadgeProps) {
  const location = resolvePersonLocation(person);
  const { data: weather, isLoading, isError, refetch } = useLocationWeather(
    location.coords,
    { enabled: location.hasValidCoords },
  );

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!location.hasValidCoords) return undefined;
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, CLOCK_TICK_MS);
    return () => window.clearInterval(intervalId);
  }, [location.hasValidCoords]);

  if (!location.hasValidCoords) {
    return (
      <div
        className={cn(
          "inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-control border border-separator bg-surface-elevated px-3 py-1.5 text-xs text-content-muted",
          className,
        )}
      >
        <span className="inline-flex items-center gap-1 font-medium text-content-main">
          <MapPin className="size-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>{location.cityLabel}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>Ubicación sin clima en vivo</span>
      </div>
    );
  }

  if (isLoading && !weather) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "inline-flex flex-wrap items-center gap-2 rounded-control border border-separator bg-surface-elevated px-3 py-1.5 text-xs text-content-muted",
          className,
        )}
      >
        <MapPin className="size-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
        <span className="font-medium text-content-main">{location.cityLabel}</span>
        <Skeleton className="h-3.5 w-28" />
        <span className="sr-only">Cargando clima y hora local de {location.cityLabel}…</span>
      </div>
    );
  }

  if (isError && !weather) {
    return (
      <div
        role="status"
        className={cn(
          "inline-flex flex-wrap items-center gap-2 rounded-control border border-separator bg-surface-elevated px-3 py-1.5 text-xs text-content-muted",
          className,
        )}
      >
        <span className="inline-flex items-center gap-1 font-medium text-content-main">
          <MapPin className="size-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>{location.cityLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-danger-content">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Clima temporalmente no disponible</span>
        </span>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-control border border-separator bg-surface-elevated px-2 py-0.5 text-xs font-medium text-content-main hover:bg-surface-section focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          aria-label={`Reintentar clima para ${location.cityLabel}`}
        >
          <RefreshCw className="size-3" aria-hidden="true" />
          <span>Reintentar</span>
        </button>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  const liveClock =
    formatLocalClock(weather.timezone, now) ??
    weather.localTimeLabel ??
    "Hora local no disponible";

  return (
    <div
      aria-label={`Clima y hora local en ${location.cityLabel}`}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-control border border-separator bg-surface-elevated px-3 py-2 text-xs text-content-main sm:text-sm",
        compact && "px-2.5 py-1.5 text-xs",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-medium text-content-main">
        <MapPin className="size-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
        <span>{location.cityLabel}</span>
        {location.isMappedCity && !compact && (
          <span className="text-xs font-normal text-content-muted">
            ({location.originalCity})
          </span>
        )}
      </span>

      <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-content-main">
        <ConditionIcon condition={weather.condition} isDay={weather.isDay} />
        <span>{Math.round(weather.temperatureC)}°C</span>
        <span className="font-normal text-content-muted">{weather.conditionLabel}</span>
      </span>

      <span className="inline-flex items-center gap-1 tabular-nums text-content-muted">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{liveClock}</span>
      </span>
    </div>
  );
}
