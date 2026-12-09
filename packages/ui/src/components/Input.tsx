import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@portfolio/shared";

/** Props de `Input`. */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/** Campo de texto con etiqueta, ayuda y error accesibles. */
export function Input({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: InputProps) {
  const errorId = id && error ? `${id}-error` : undefined;
  const hintId = id && hint && !error ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-content-main">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId ?? hintId}
        className={cn(
          "min-h-11 w-full rounded-control border bg-surface-elevated px-3.5 py-2 text-sm text-content-main placeholder:text-content-muted transition-colors",
          error ? "border-line-danger" : "border-content-muted",
          "disabled:cursor-not-allowed disabled:bg-separator disabled:text-content-muted",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger-content">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-content-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Props de `TextArea`. */
export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

/** Área de texto con la misma semántica que Input (label asociado, aria-invalid, error anunciado). */
export function TextArea({ id, label, error, className, ...props }: TextAreaProps) {
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-content-main">
          {label}
        </label>
      )}
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "w-full resize-none rounded-control border bg-surface-elevated px-3.5 py-2 text-sm text-content-main placeholder:text-content-muted transition-colors",
          error ? "border-line-danger" : "border-content-muted",
          "disabled:cursor-not-allowed disabled:bg-separator disabled:text-content-muted",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger-content">
          {error}
        </p>
      )}
    </div>
  );
}
