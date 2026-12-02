import React from "react";
import { cva } from "class-variance-authority";

import type { CustomCssProps, Shape } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

const chipVariants = cva(
  "inline-flex h-8 max-w-full items-center justify-center whitespace-nowrap px-3 text-[0.8125rem] font-semibold tracking-[0.05rem]",
  {
    variants: {
      variant: { filled: "", outlined: "border border-solid bg-transparent" },
      color: {
        default: "",
        primary: "",
        secondary: "",
        light: "",
        success: "",
        error: "",
        info: "",
        warning: "",
      },
      size: { small: "h-6 px-2 text-xs", medium: "" },
      shape: {
        rectangular: "rounded-none",
        square: "rounded-none",
        rounded: "rounded-[0.125rem]",
        circular: "rounded-full",
      },
    },
    compoundVariants: [
      {
        variant: "filled",
        color: "default",
        className: "bg-black/[0.08] text-text",
      },
      {
        variant: "outlined",
        color: "default",
        className: "border-grey-400 text-text",
      },
      {
        variant: "filled",
        color: "primary",
        className: "bg-primary text-primary-contrast",
      },
      {
        variant: "outlined",
        color: "primary",
        className: "border-primary text-primary",
      },
      {
        variant: "filled",
        color: "secondary",
        className: "bg-secondary text-secondary-contrast",
      },
      {
        variant: "outlined",
        color: "secondary",
        className: "border-secondary text-secondary",
      },
      { variant: "filled", color: "light", className: "bg-white text-text" },
      {
        variant: "outlined",
        color: "light",
        className: "border-white text-white",
      },
      {
        variant: "filled",
        color: "success",
        className: "bg-success text-white",
      },
      { variant: "filled", color: "error", className: "bg-error text-white" },
    ],
    defaultVariants: {
      variant: "filled",
      color: "default",
      size: "medium",
      shape: "circular",
    },
  },
);

type ChipColor =
  | "default"
  | "primary"
  | "secondary"
  | "light"
  | "success"
  | "error"
  | "info"
  | "warning";

interface ChipProps {
  label?: React.ReactNode;
  color?: ChipColor;
  variant?: "filled" | "outlined";
  size?: "small" | "medium";
  shape?: Shape | "rectangular";
  uppercase?: boolean;
  style?: CustomCssProps;
  className?: string;
}

export const Chip = ({
  label,
  color,
  variant,
  size,
  shape = "circular",
  uppercase = true,
  style,
  className,
}: ChipProps) => (
  <Box
    component="span"
    className={cn(
      chipVariants({ variant, color, size, shape }),
      uppercase ? "uppercase" : "normal-case",
      className,
    )}
    style={style}
  >
    <span className="overflow-hidden text-ellipsis">{label}</span>
  </Box>
);
