/** Categoría del fallo, para decidir qué mostrar o si reintentar. */
export type AppErrorCode =
  | "network"
  | "timeout"
  | "http"
  | "notFound"
  | "rateLimit"
  | "invalidResponse"
  | "validation"
  | "unknown";

/** Datos del límite de peticiones; `resetAt` va en milisegundos. */
export interface AppErrorMeta {
  resetAt?: number;
  remaining?: number;
}

/** Error común de la aplicación, con código y estado HTTP opcional. */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status?: number;
  readonly meta?: AppErrorMeta;

  constructor(code: AppErrorCode, message: string, status?: number, meta?: AppErrorMeta) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.meta = meta;
  }
}

/** Indica si un valor capturado es un `AppError`. */
export const isAppError = (error: unknown): error is AppError => error instanceof AppError;
