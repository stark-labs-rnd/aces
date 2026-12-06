import React from "react";

import { Box } from "./box";
import { cn } from "./system";

interface SkeletonProps {
  variant?: "text" | "rectangular" | "rounded" | "circular";
  animation?: "pulse" | "wave" | false;
  component?: React.ElementType;
  /** px number or CSS length. */
  width?: string | number;
  /** px number or CSS length. */
  height?: string | number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const toCss = (v?: string | number) => (typeof v === "number" ? `${v}px` : v);

/**
 * Loading placeholder in the surface tint (bg-subtle; the skin deepens it), so it
 * shows on any section. Hooks: skeleton (data-variant). Skin: skeleton.css.
 */
export const Skeleton = ({
  variant = "rectangular",
  animation = "wave",
  component = "div",
  width,
  height,
  className,
  style,
  children,
}: SkeletonProps) => (
  <Box
    component={component}
    data-slot="skeleton"
    data-variant={variant}
    aria-hidden="true"
    className={cn(
      "block bg-subtle",
      variant === "circular" && "rounded-full",
      variant === "text" && "my-0 h-[1.2em] origin-[0_55%] scale-y-60",
      animation && "animate-pulse",
      children && "[&>*]:invisible",
      className,
    )}
    style={{ width: toCss(width), height: toCss(height), ...style }}
  >
    {children}
  </Box>
);
