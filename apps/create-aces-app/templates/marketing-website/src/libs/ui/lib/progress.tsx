"use client";

import React from "react";
import { Progress } from "@base-ui/react/progress";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { cn, mergeSx, renderSx } from "./system";

interface LinearProgressProps {
  variant?: "determinate" | "indeterminate";
  value?: number;
  color?: "primary" | "secondary" | "success" | "error" | "inherit";
  borderRadius?: ResponsiveSpacing;
  margin?: ResponsiveSpacing;
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  height?: ResponsiveSpacing;
  maxWidth?: ResponsiveSpacing;
  style?: CustomCssProps;
  className?: string;
}

const BAR: Record<string, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  error: "bg-error",
  inherit: "bg-current",
};

const TRACK: Record<string, string> = {
  primary: "bg-primary-light",
  secondary: "bg-secondary-light",
  success: "bg-success-light",
  error: "bg-error-light",
  inherit: "bg-current/20",
};

export const LinearProgress = ({
  variant = "determinate",
  value = 0,
  color = "primary",
  borderRadius = "999px",
  margin,
  marginX,
  marginY,
  height = "10px",
  maxWidth,
  style,
  className,
}: LinearProgressProps) => {
  const { className: sxClass, styles } = renderSx(
    mergeSx(
      {
        borderRadius,
        margin,
        marginX,
        marginY,
        height,
        maxWidth,
        width: "100%",
      },
      style,
    ),
  );
  return (
    <>
      {styles}
      <Progress.Root
        value={variant === "indeterminate" ? null : value}
        className={cn("block", sxClass, className)}
      >
        <Progress.Track
          className={cn(
            "relative block h-full w-full overflow-hidden rounded-[inherit]",
            TRACK[color],
          )}
        >
          <Progress.Indicator
            className={cn(
              "block h-full rounded-[inherit] transition-[width] duration-300",
              BAR[color],
              variant === "indeterminate" && "w-1/3 animate-pulse",
            )}
          />
        </Progress.Track>
      </Progress.Root>
    </>
  );
};
