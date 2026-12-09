import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ComponentType,
  ReactElement,
  ReactNode,
} from "react";
import { cn } from "@portfolio/shared";

/** Estilo del botón. */
export type ButtonVariant = "primary" | "secondary" | "neutral" | "ghost" | "danger";
/** Tamaño del botón. */
export type ButtonSize = "sm" | "md" | "lg";

type IconComponent = ComponentType<{ className?: string }>;

interface ButtonVisualProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icono decorativo (aria-hidden). */
  icon?: IconComponent;
  /** Sustituye el contenido por un estado "Procesando…" anunciado a lectores de pantalla. */
  isLoading?: boolean;
  children?: ReactNode;
}

/** Props de `Button` como botón. */
export type ButtonProps = ButtonVisualProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { as?: "button" };

/** Props de `Button` como enlace. */
export type ButtonLinkProps = ButtonVisualProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { as: "a" };

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-all " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base " +
  "disabled:cursor-not-allowed disabled:opacity-70 motion-safe:hover:scale-105 motion-safe:active:scale-95";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-primary text-brand-on shadow-lg shadow-brand-primary/30 hover:opacity-90",
  secondary:
    "bg-surface-elevated text-content-main border border-separator shadow-sm hover:bg-surface-base",
  neutral:
    "bg-surface-elevated text-content-main border border-separator shadow-md hover:bg-surface-section hover:border-brand-primary/30",
  ghost:
    "bg-transparent text-content-main hover:bg-surface-elevated",
  danger:
    "bg-danger text-on-danger hover:bg-danger-hover shadow-lg",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 py-1.5 text-sm",
  md: "min-h-11 px-8 py-3 text-base",
  lg: "min-h-12 px-10 py-3.5 text-lg",
};

function Content({ icon: Icon, isLoading, children }: Pick<ButtonVisualProps, "icon" | "isLoading" | "children">) {
  if (isLoading) {
    return (
      <span role="status" className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
        <span>Procesando...</span>
      </span>
    );
  }
  return (
    <>
      {Icon && (
        <span aria-hidden="true" className="inline-flex">
          <Icon className="size-5" />
        </span>
      )}
      {/* Sin envoltorio: así icono y texto pasados como hijos comparten el flex y el gap */}
      {children}
    </>
  );
}

/** Botón o enlace (`as="a"`) con el mismo aspecto. */
export function Button(props: ButtonProps): ReactElement;
export function Button(props: ButtonLinkProps): ReactElement;
export function Button(props: ButtonProps | ButtonLinkProps): ReactElement {
  const { variant = "primary", size = "md", icon, isLoading = false, className, ...rest } = props;
  const classes = cn(BASE, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
  const content = <Content icon={icon} isLoading={isLoading}>{props.children}</Content>;

  if (rest.as === "a") {
    const { as: asLink, ...anchorProps } = rest;
    void asLink;
    return (
      <a className={classes} aria-busy={isLoading || undefined} {...anchorProps}>
        {content}
      </a>
    );
  }

  const { as: asButton, type = "button", disabled, ...buttonProps } = rest;
  void asButton;
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
