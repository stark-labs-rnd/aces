"use client";

import React from "react";
import { Progress } from "@base-ui/react/progress";

import { cn } from "./system";

/**
 * tone action (default) | success | danger | inherit (current text color).
 * Hooks: progress (data-tone, data-variant), progress-track,
 * progress-indicator. Colors and radius: skin/display.css.
 */
export type ProgressTone = "action" | "success" | "danger" | "inherit";

interface LinearProgressProps {
  variant?: "determinate" | "indeterminate";
  value?: number;
  tone?: ProgressTone;
  /** Bar height: px number or CSS length. */
  height?: number | string;
  /** px number or CSS length. */
  maxWidth?: number | string;
  /** Spacing via classes (my-4). */
  className?: string;
  style?: React.CSSProperties;
}

export const LinearProgress = ({
  variant = "determinate",
  value = 0,
  tone = "action",
  height = "10px",
  maxWidth,
  className,
  style,
}: LinearProgressProps) => (
  <Progress.Root
    data-slot="progress"
    data-tone={tone}
    data-variant={variant}
    value={variant === "indeterminate" ? null : value}
    className={cn("block w-full", className)}
    style={{ height, maxWidth, ...style }}
  >
    <Progress.Track
      data-slot="progress-track"
      className="relative block h-full w-full overflow-hidden rounded-[inherit] bg-[var(--progress-track,var(--color-subtle))]"
    >
      <Progress.Indicator
        data-slot="progress-indicator"
        className={cn(
          // Component tokens (set by the skin); currentColor in Unstyled.
          "block h-full rounded-[inherit] bg-[var(--progress-bar,currentColor)] transition-[width] duration-300",
          variant === "indeterminate" && "w-1/3 animate-pulse",
        )}
      />
    </Progress.Track>
  </Progress.Root>
);
