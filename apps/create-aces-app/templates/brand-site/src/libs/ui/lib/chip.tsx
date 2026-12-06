import React from "react";

import { cn } from "./system";

/**
 * Small label. data-variant: filled | outlined; data-tone: default | accent.
 * Looks come from the skin ([data-slot="chip"]).
 */
interface ChipProps {
  label?: React.ReactNode;
  variant?: "filled" | "outlined";
  tone?: "default" | "accent";
  size?: "small" | "medium";
  uppercase?: boolean;
  className?: string;
}

export const Chip = ({
  label,
  variant = "filled",
  tone = "default",
  size = "medium",
  uppercase = true,
  className,
}: ChipProps) => (
  <span
    data-slot="chip"
    data-variant={variant}
    data-tone={tone}
    data-size={size}
    className={cn(
      "inline-flex max-w-full items-center justify-center whitespace-nowrap",
      size === "small" ? "h-6 px-2" : "h-8 px-3",
      uppercase ? "uppercase" : "normal-case",
      className,
    )}
  >
    <span className="overflow-hidden text-ellipsis">{label}</span>
  </span>
);
