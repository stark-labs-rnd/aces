import React from "react";

import { cn } from "./system";

/**
 * primary   filled with the action color
 * secondary filled with the surface's text color (inverse of the section)
 * outline   border only
 * ghost     no border or fill until hover
 * link      text link styling
 *
 * Looks come from the skin ([data-slot="button"][data-variant=…]); colors
 * follow the section's data-surface.
 */
export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "small" | "medium" | "large";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  /** Render as another element (e.g. "a", "span" inside a link). */
  component?: React.ElementType;
  href?: string;
  target?: string;
  rel?: string;
  [dataAttr: `data-${string}`]: unknown;
}

export const Button = ({
  variant = "primary",
  size = "medium",
  fullWidth,
  fullWidthMobile,
  startIcon,
  endIcon,
  component: Component = "button",
  className,
  children,
  type,
  ...props
}: ButtonProps) => (
  <Component
    data-slot="button"
    data-variant={variant}
    data-size={size}
    type={Component === "button" ? (type ?? "button") : type}
    className={cn(
      "relative inline-flex cursor-pointer items-center justify-center gap-2 disabled:pointer-events-none disabled:opacity-50",
      fullWidth ? "w-full" : fullWidthMobile ? "w-full md:w-auto" : "w-auto",
      className,
    )}
    {...props}
  >
    {startIcon && (
      <span data-slot="button-icon" className="inline-flex">
        {startIcon}
      </span>
    )}
    {children}
    {endIcon && (
      <span data-slot="button-icon" className="inline-flex">
        {endIcon}
      </span>
    )}
  </Component>
);
