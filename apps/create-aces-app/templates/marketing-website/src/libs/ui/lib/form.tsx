import React from "react";

import type { Size } from "@aces/types";

import { cn } from "./system";

interface FormControlProps {
  variant?: "outlined" | "standard" | "filled";
  size?: Size;
  fullWidth?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Field wrapper (label + control). Hook: [data-slot="form-control"]. */
export function FormControl({
  variant,
  size,
  fullWidth,
  className,
  style,
  children,
}: FormControlProps) {
  return (
    <div
      data-slot="form-control"
      data-variant={variant}
      data-size={size}
      className={cn(
        "relative m-0 inline-flex min-w-0 flex-col border-0 p-0 align-top",
        fullWidth && "w-full",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}
