import { useId, useState } from "react";
import { cn } from "@portfolio/shared";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  LocateFixed,
  MapPin,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  useVisitorWeather,
  type VisitorWeatherState,
} from "../hooks/useWeather";
import type { WeatherCondition } from "../model/weather";

/** Propiedades públicas del widget de clima compartido. */
export interface WeatherWidgetProps {
  /** Estado compartido opcional proveniente de `useVisitorWeather()` para evitar doble petición. */
  state?: VisitorWeatherState;
  /** Clases CSS opcionales para el contenedor del widget. */
  className?: string;
  /** Permite mostrar inicialmente el panel expandido. */
  defaultExpanded?: boolean;
}

interface WeatherConditionIconProps {
  condition: WeatherCondition;
  isDay?: boolean;
  className?: string;
}

function WeatherConditionIcon({
  condition,
  isDay = true,
  className,
}: WeatherConditionIconProps) {
  const iconClass = cn("shrink-0 text-brand-primary", className);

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

const FOCUS_RING_CLASS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated";

interface WeatherWidgetViewProps {
  state: VisitorWeatherState;
  className?: string;
  defaultExpanded: boolean;
}

function WeatherWidgetView({
  state,
  className,
  defaultExpanded,
}: WeatherWidgetViewProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const panelId = useId();
  const {
    weather,
    isLoading,
    isError,
    isFetching,
    refetch,
    geoStatus,
    geoMessage,
    requestUserLocation,
    resetToDefault,
  } = state;

  if (isLoading && !weather) {
    return (
      <section
        aria-label="Clima actual"
        role="status"
        aria-live="polite"
        className={cn(
          "flex h-14 items-center rounded-card border border-separator bg-surface-elevated px-3.5 text-content-main shadow-xs sm:px-4",
          className,
        )}
      >
        <span className="sr-only">Cargando información del clima…</span>
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 shrink-0 rounded-control bg-surface-section motion-safe:animate-pulse" />
            <div className="h-4 w-32 rounded-control bg-surface-section motion-safe:animate-pulse" />
          </div>
          <div className="h-9 w-24 shrink-0 rounded-control bg-surface-section motion-safe:animate-pulse" />
        </div>
      </section>
    );
  }

  if (isError && !weather) {
    return (
      <section
        aria-label="Clima actual"
        role="alert"
        className={cn(
          "flex min-h-14 items-center rounded-card border border-line-danger bg-surface-elevated px-3.5 py-2 text-content-main shadow-xs sm:px-4",
          className,
        )}
      >
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-danger-content sm:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">No se pudo cargar el clima actual.</span>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-control bg-brand-primary px-3 py-1.5 text-xs font-medium text-brand-on hover:bg-brand-primary/90 motion-safe:transition-colors sm:text-sm",
              FOCUS_RING_CLASS,
            )}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reintentar</span>
          </button>
        </div>
      </section>
    );
  }

  if (!weather) {
    return null;
  }

  const isGeoWarning = geoStatus === "denied" || geoStatus === "error";

  return (
    <section
      aria-label="Clima actual"
      className={cn(
        "rounded-card border border-separator bg-surface-elevated text-content-main shadow-xs",
        className,
      )}
    >
      <div className="flex h-14 items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-surface-elevated">
              <WeatherConditionIcon
                condition={weather.condition}
                isDay={weather.isDay}
                className="h-4 w-4"
              />
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tabular-nums text-content-main sm:text-lg">
                {Math.round(weather.temperatureC)}°C
              </span>
              <span className="hidden text-sm font-medium text-content-muted xl:inline">
                {weather.conditionLabel}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-x-2.5 text-xs text-content-muted sm:text-sm">
            <span className="inline-flex shrink-0 items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="whitespace-nowrap">{weather.location.label}</span>
            </span>
            <span className="hidden items-center gap-1 tabular-nums lg:inline-flex">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{weather.localTimeLabel}</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={() => setIsExpanded((prev) => !prev)}
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-content-main hover:bg-surface-section motion-safe:transition-colors sm:px-3 sm:text-sm",
            FOCUS_RING_CLASS,
          )}
        >
          <span>{isExpanded ? "Ocultar detalle" : "Ver pronóstico"}</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {geoMessage ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mx-3.5 mb-3 flex items-center gap-2 rounded-control border px-3 py-2 text-xs sm:mx-4 sm:text-sm",
            isGeoWarning
              ? "border-line-danger bg-surface-elevated text-danger-content"
              : "border-content-muted bg-surface-elevated text-content-main",
          )}
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{geoMessage}</span>
        </div>
      ) : null}

      <div
        id={panelId}
        hidden={!isExpanded}
        className="border-t border-separator px-3.5 py-3.5 sm:px-4"
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-control bg-surface-elevated px-3 py-2">
            <Thermometer className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-content-muted">Sensación térmica</p>
              <p className="text-sm font-semibold tabular-nums text-content-main">
                {Math.round(weather.apparentTemperatureC)}°C
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-control bg-surface-elevated px-3 py-2">
            <Droplets className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-content-muted">Humedad</p>
              <p className="text-sm font-semibold tabular-nums text-content-main">
                {Math.round(weather.humidityPercent)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-control bg-surface-elevated px-3 py-2">
            <Wind className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-content-muted">Viento</p>
              <p className="text-sm font-semibold tabular-nums text-content-main">
                {Math.round(weather.windSpeedKmh)} km/h
              </p>
            </div>
          </div>
        </div>

        {weather.hourly.length > 0 ? (
          <div className="mt-3.5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-content-muted">
              Próximas horas
            </p>
            <ul
              aria-label="Pronóstico por hora"
              className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 lg:grid-cols-8"
            >
              {weather.hourly.map((point) => (
                <li
                  key={point.time}
                  className="flex min-w-20 flex-col items-center gap-1 rounded-control border border-separator bg-surface-elevated px-2.5 py-2 text-center"
                >
                  <span className="text-xs font-medium tabular-nums text-content-muted">
                    {point.hourLabel}
                  </span>
                  <WeatherConditionIcon
                    condition={point.condition}
                    isDay={weather.isDay}
                    className="h-4 w-4"
                  />
                  <span className="text-sm font-semibold tabular-nums text-content-main">
                    {Math.round(point.temperatureC)}°C
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs tabular-nums text-content-muted">
                    <Droplets className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{point.precipitationProbability}%</span>
                    <span className="sr-only">de probabilidad de precipitación</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={requestUserLocation}
              disabled={geoStatus === "requesting"}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-control bg-brand-primary px-3.5 py-2 text-xs font-medium text-brand-on hover:bg-brand-primary/90 disabled:cursor-not-allowed disabled:bg-separator disabled:text-content-muted motion-safe:transition-colors sm:text-sm",
                FOCUS_RING_CLASS,
              )}
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              <span>
                {geoStatus === "requesting"
                  ? "Obteniendo ubicación…"
                  : "Usar mi ubicación"}
              </span>
            </button>

            {geoStatus === "granted" ? (
              <button
                type="button"
                onClick={resetToDefault}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-control bg-surface-section px-3.5 py-2 text-xs font-medium text-content-main hover:bg-separator motion-safe:transition-colors sm:text-sm",
                  FOCUS_RING_CLASS,
                )}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Volver a Lima</span>
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-3 py-2 text-xs font-medium text-content-muted hover:bg-surface-elevated hover:text-content-main disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-colors sm:text-sm",
              FOCUS_RING_CLASS,
            )}
          >
            <RefreshCw
              className={cn("h-4 w-4", isFetching && "motion-safe:animate-spin")}
              aria-hidden="true"
            />
            <span>Actualizar</span>
          </button>
        </div>
      </div>
    </section>
  );
}

interface ManagedWeatherWidgetProps {
  className?: string;
  defaultExpanded: boolean;
}

function ManagedWeatherWidget({
  className,
  defaultExpanded,
}: ManagedWeatherWidgetProps) {
  const state = useVisitorWeather();
  return (
    <WeatherWidgetView
      state={state}
      className={className}
      defaultExpanded={defaultExpanded}
    />
  );
}

/**
 * Widget accesible y responsive de clima actual y pronóstico horario.
 * Acepta un estado compartido de `useVisitorWeather()` o lo gestiona internamente por defecto.
 */
export function WeatherWidget({
  state,
  className,
  defaultExpanded = false,
}: WeatherWidgetProps) {
  if (state) {
    return (
      <WeatherWidgetView
        state={state}
        className={className}
        defaultExpanded={defaultExpanded}
      />
    );
  }

  return (
    <ManagedWeatherWidget
      className={className}
      defaultExpanded={defaultExpanded}
    />
  );
}
