import { AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { Button } from "@portfolio/ui";
import type { GithubRateLimitInfo } from "../model/useGithubSearch";

/** Props de `RateLimitBanner`. */
export interface RateLimitBannerProps {
  info: GithubRateLimitInfo;
  onRetry?: () => void;
  onExploreRecipes?: () => void;
}

/** Aviso claro y accesible cuando la API pública de GitHub alcanza su límite horario. */
export function RateLimitBanner({
  info,
  onRetry,
  onExploreRecipes,
}: RateLimitBannerProps) {
  return (
    <div
      role={info.isShowingCached ? "status" : "alert"}
      aria-live="polite"
      className="rounded-card border border-line-danger bg-surface-elevated p-4 text-content-main"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-control bg-warning text-on-warning"
            aria-hidden="true"
          >
            <AlertTriangle className="size-5" />
          </span>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-content-main">
              Límite temporal de consultas alcanzado
            </h3>
            <p className="text-sm text-content-muted">{info.message}</p>
            {info.resetTimeLabel && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-content-main">
                <Clock className="size-3.5 text-brand-primary" aria-hidden="true" />
                <span>Reinicio estimado: {info.resetTimeLabel}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Reintentar</span>
            </Button>
          )}
          {onExploreRecipes && (
            <Button variant="ghost" size="sm" onClick={onExploreRecipes}>
              Seguir explorando postres
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
