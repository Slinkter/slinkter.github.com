import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@portfolio/shared";
import { Button } from "./Button";

/** Marcador de carga; oculto a lectores de pantalla. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-control bg-surface-section", className)}
    />
  );
}

/** Indicador de carga anunciado a lectores de pantalla. */
export function Spinner({ label = "Cargando..." }: { label?: string }) {
  return (
    <div role="status" className="inline-flex items-center gap-2 text-sm text-content-muted">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** Props de `EmptyState`. */
export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

/** Mensaje para cuando no hay datos. */
export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-separator bg-surface-elevated px-6 py-12 text-center">
      <div className="mb-3 rounded-full bg-surface-elevated p-3 text-content-muted" aria-hidden="true">
        {icon ?? <Inbox className="size-6" />}
      </div>
      <h2 className="text-lg font-semibold text-content-main">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-content-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Props de `ErrorState`. */
export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** Mensaje de error con reintento opcional. */
export function ErrorState({
  title = "No se pudo cargar la información",
  message,
  onRetry,
  retryLabel = "Reintentar",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-card border border-line-danger bg-surface-elevated px-6 py-10 text-center"
    >
      <div className="mb-3 rounded-full bg-danger/10 p-3 text-danger-content" aria-hidden="true">
        <AlertTriangle className="size-6" />
      </div>
      <h2 className="text-lg font-semibold text-content-main">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-content-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          <RefreshCw className="size-4" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

/** Props de `StateBoundary`. */
export interface StateBoundaryProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty?: boolean;
  loadingFallback: ReactNode;
  errorFallback: ReactNode;
  emptyFallback?: ReactNode;
  children: ReactNode;
}

/** Elige entre carga, error, vacío o contenido, en ese orden. */
export function StateBoundary({
  isLoading,
  isError,
  isEmpty = false,
  loadingFallback,
  errorFallback,
  emptyFallback,
  children,
}: StateBoundaryProps) {
  if (isLoading) return <>{loadingFallback}</>;
  if (isError) return <>{errorFallback}</>;
  if (isEmpty && emptyFallback) return <>{emptyFallback}</>;
  return <>{children}</>;
}
