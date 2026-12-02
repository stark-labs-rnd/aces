import React from "react";
import { cva } from "class-variance-authority";

import type { CustomCssProps, Shape } from "@aces/types";

import { cn, renderSx } from "./system";

type IconButtonColor = "primary" | "secondary" | "light" | "info" | "inherit";
type IconButtonVariant = "standard" | "contained" | "outlined";

const iconButtonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center border-0 bg-transparent transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary",
  {
    variants: {
      variant: { standard: "", contained: "", outlined: "" },
      color: {
        primary: "",
        secondary: "",
        light: "",
        info: "",
        inherit: "text-inherit",
      },
      size: { small: "p-2", medium: "p-3", large: "p-[26px]" },
      shape: {
        rectangular: "rounded-none",
        square: "rounded-none",
        rounded: "rounded-lg",
        circular: "rounded-full",
      },
    },
    compoundVariants: [
      {
        color: "primary",
        variant: "standard",
        className: "text-primary hover:bg-primary/10",
      },
      {
        color: "primary",
        variant: "contained",
        className:
          "bg-primary-light text-primary hover:bg-[color-mix(in_srgb,var(--color-primary-light)_92%,black)]",
      },
      {
        color: "primary",
        variant: "outlined",
        className:
          "border-2 border-solid border-primary bg-white text-black hover:bg-primary-light",
      },
      {
        color: "secondary",
        variant: "standard",
        className: "text-secondary hover:bg-secondary/10",
      },
      {
        color: "secondary",
        variant: "contained",
        className: "bg-grey-100 text-secondary hover:bg-grey-200",
      },
      {
        color: "secondary",
        variant: "outlined",
        className:
          "border-2 border-solid border-secondary bg-white text-black hover:bg-grey-100",
      },
      {
        color: "light",
        variant: "standard",
        className: "text-white hover:bg-black/[0.08]",
      },
      {
        color: "light",
        variant: "contained",
        className: "bg-white text-primary hover:bg-grey-100",
      },
      {
        color: "light",
        variant: "outlined",
        className:
          "border border-solid border-grey-300 text-black hover:bg-grey-100",
      },
      {
        color: "info",
        variant: "outlined",
        className:
          "border-2 border-solid border-tertiary-yellow text-white hover:bg-tertiary-yellow",
      },
    ],
  },
);

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "style"
> {
  color?: IconButtonColor;
  size?: "small" | "medium" | "large";
  variant?: IconButtonVariant;
  shape?: Shape | "rectangular";
  style?: CustomCssProps;
  ref?: React.Ref<HTMLButtonElement>;
}

export const IconButton = ({
  color = "primary",
  size = "medium",
  shape = "circular",
  variant = "standard",
  style,
  className,
  type = "button",
  ...props
}: IconButtonProps) => {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <button
        type={type}
        className={cn(
          iconButtonVariants({ color, size, shape, variant }),
          sxClass,
          className,
        )}
        {...props}
      />
    </>
  );
};
