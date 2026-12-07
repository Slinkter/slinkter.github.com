export type AppErrorCode =
  | "network"
  | "timeout"
  | "http"
  | "notFound"
  | "rateLimit"
  | "invalidResponse"
  | "validation"
  | "unknown";

export interface AppErrorMeta {
  resetAt?: number;
  remaining?: number;
}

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

export const isAppError = (error: unknown): error is AppError => error instanceof AppError;
