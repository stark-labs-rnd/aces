import React from "react";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

type BadgeColor =
  | "default"
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning";

interface BadgeProps {
  anchorOrigin?: { vertical: "top" | "bottom"; horizontal: "left" | "right" };
  badgeContent?: React.ReactNode;
  children?: React.ReactNode;
  color?: BadgeColor;
  invisible?: boolean;
  max?: number;
  overlap?: "rectangular" | "circular";
  showZero?: boolean;
  variant?: "standard" | "dot";
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  marginTop?: ResponsiveSpacing;
  marginRight?: ResponsiveSpacing;
  marginBottom?: ResponsiveSpacing;
  marginLeft?: ResponsiveSpacing;
  style?: CustomCssProps;
  className?: string;
}

const COLORS: Record<BadgeColor, string> = {
  default: "bg-grey-500 text-white",
  primary: "bg-primary text-primary-contrast",
  secondary: "bg-secondary text-secondary-contrast",
  error: "bg-error text-white",
  info: "bg-primary-light text-primary-dark",
  success: "bg-success text-white",
  warning: "bg-tertiary-yellow text-black",
};

export const Badge = ({
  anchorOrigin = { vertical: "top", horizontal: "right" },
  badgeContent,
  children,
  color = "default",
  invisible,
  max = 99,
  overlap = "rectangular",
  showZero,
  variant = "standard",
  style,
  className,
  ...spacing
}: BadgeProps) => {
  const isZero = badgeContent === 0 || badgeContent === "0";
  const hidden = invisible || (isZero && !showZero && variant !== "dot");
  const content =
    variant === "dot"
      ? null
      : typeof badgeContent === "number" && badgeContent > max
        ? `${max}+`
        : badgeContent;
  const inset = overlap === "circular" ? "14%" : "0";

  return (
    <Box
      component="span"
      className={cn("relative inline-flex shrink-0 align-middle", className)}
      style={style}
      {...spacing}
    >
      {children}
      <span
        className={cn(
          "absolute z-[1] flex items-center justify-center rounded-full font-medium transition-transform",
          variant === "dot" ? "size-2 min-w-2" : "h-5 min-w-5 px-1.5 text-xs",
          COLORS[color],
          hidden && "scale-0",
        )}
        style={{
          [anchorOrigin.vertical]: inset,
          [anchorOrigin.horizontal]: inset,
          transform: `translate(${anchorOrigin.horizontal === "right" ? "50%" : "-50%"}, ${anchorOrigin.vertical === "top" ? "-50%" : "50%"})${hidden ? " scale(0)" : ""}`,
        }}
      >
        {content}
      </span>
    </Box>
  );
};
