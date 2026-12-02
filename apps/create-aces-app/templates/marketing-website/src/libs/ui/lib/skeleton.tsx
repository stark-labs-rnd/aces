import React from "react";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface SkeletonProps {
  variant?: "text" | "rectangular" | "rounded" | "circular";
  animation?: "pulse" | "wave" | false;
  component?: React.ElementType;
  width?: string | number;
  height?: string | number;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

const toCss = (v?: string | number) => (typeof v === "number" ? `${v}px` : v);

export const Skeleton = ({
  variant = "rectangular",
  animation = "wave",
  component = "div",
  width,
  height,
  style,
  className,
  children,
}: SkeletonProps) => (
  <Box
    component={component}
    aria-hidden="true"
    className={cn(
      "block bg-black/[0.11]",
      variant === "circular" && "rounded-full",
      variant === "rounded" && "rounded",
      variant === "text" && "my-0 h-[1.2em] origin-[0_55%] scale-y-60 rounded",
      animation && "animate-pulse",
      children && "[&>*]:invisible",
      className,
    )}
    style={
      [{ width: toCss(width), height: toCss(height) }, style] as CustomCssProps
    }
  >
    {children}
  </Box>
);
