import type { InputHTMLAttributes } from "react";
import { cn } from "@portfolio/shared";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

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
        <label htmlFor={id} className="text-sm font-medium text-content">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId ?? hintId}
        className={cn(
          "min-h-11 w-full rounded-control border bg-surface px-3.5 py-2 text-sm text-content placeholder:text-content-muted transition-colors",
          error ? "border-line-danger" : "border-line-control",
          "disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-disabled",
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
