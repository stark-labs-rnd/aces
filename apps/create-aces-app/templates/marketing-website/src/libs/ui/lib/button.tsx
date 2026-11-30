import React from "react";
import { cva } from "class-variance-authority";

import type { CustomCssProps, Shape } from "@aces/types";

import { Box } from "./box";
import { cn, renderSx } from "./system";

export type ButtonColor =
  | "primary"
  | "secondary"
  | "light"
  | "inherit"
  | "info"
  | "success"
  | "error"
  | "warning";
export type ButtonVariant = "contained" | "outlined" | "text";
type ButtonShape = Shape | "rectangular";

export const buttonVariants = cva(
  [
    "relative inline-flex cursor-pointer items-center justify-center gap-0 font-header leading-none normal-case",
    "border-2 border-solid shadow-none transition-colors duration-200",
    "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-primary",
    "disabled:pointer-events-none disabled:opacity-50",
    "whitespace-normal text-left md:text-center",
  ],
  {
    variants: {
      variant: {
        contained: "",
        outlined: "",
        text: "rounded-[4px] border-0 !px-3 !py-0.5",
      },
      color: {
        primary: "",
        secondary: "",
        light: "",
        inherit: "border-transparent bg-transparent text-inherit",
        info: "",
        success: "",
        error: "",
        warning: "",
      },
      size: {
        small: "px-6 py-5 text-body1",
        medium: "px-8 py-6 text-body2",
        large: "px-10 py-7 text-body2",
      },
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
        variant: "contained",
        className:
          "border-primary bg-primary text-primary-contrast hover:border-primary-dark hover:bg-primary-dark",
      },
      {
        color: "primary",
        variant: "outlined",
        className:
          "border-primary bg-transparent text-black hover:bg-primary-light",
      },
      {
        color: "secondary",
        variant: "contained",
        className:
          "border-white bg-white text-secondary hover:border-grey-100 hover:bg-grey-100",
      },
      {
        color: "secondary",
        variant: "outlined",
        className:
          "border-white bg-transparent text-white hover:border-grey-100 hover:text-grey-100",
      },
      {
        color: "light",
        variant: "contained",
        className:
          "border-primary-light bg-primary-light text-primary hover:text-primary-dark",
      },
      {
        color: "light",
        variant: "outlined",
        className:
          "border-primary-light bg-white text-primary hover:border-primary",
      },
      {
        color: "primary",
        variant: "text",
        className: "bg-transparent text-primary hover:bg-black/[0.025]",
      },
      {
        color: "secondary",
        variant: "text",
        className: "bg-transparent text-black hover:bg-black/[0.025]",
      },
      {
        color: "light",
        variant: "text",
        className: "bg-transparent text-white hover:bg-white/[0.025]",
      },
    ],
    defaultVariants: {
      variant: "text",
      color: "primary",
      size: "medium",
      shape: "circular",
    },
  },
);

export interface ButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "style"
> {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: "small" | "medium" | "large";
  shape?: ButtonShape;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  component?: React.ElementType;
  href?: string;
  target?: string;
  style?: CustomCssProps;
  [dataAttr: `data-${string}`]: unknown;
}

export const Button = ({
  variant = "text",
  color = "primary",
  size = "medium",
  shape = "circular",
  fullWidth,
  fullWidthMobile,
  startIcon,
  endIcon,
  component: Component = "button",
  className,
  style,
  children,
  type,
  ...props
}: ButtonProps) => {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <Component
        type={Component === "button" ? (type ?? "button") : type}
        className={cn(
          buttonVariants({ variant, color, size, shape }),
          fullWidth
            ? "w-full"
            : fullWidthMobile
              ? "w-full md:w-auto"
              : "w-auto",
          sxClass,
          className,
        )}
        {...props}
      >
        {startIcon && (
          <span className="mr-2 -ml-1 inline-flex">{startIcon}</span>
        )}
        {children}
        {endIcon && <span className="-mr-1 ml-2 inline-flex">{endIcon}</span>}
      </Component>
    </>
  );
};

interface TextButtonProps extends ButtonProps {
  stretch?: boolean;
}

export const TextButton = ({
  stretch,
  className,
  children,
  ...rest
}: TextButtonProps) => (
  <Button
    color="inherit"
    variant="text"
    className={cn("relative min-w-0 !p-0 hover:bg-transparent", className)}
    {...rest}
  >
    {stretch && <Box component="span" className="absolute inset-0 z-[1]" />}
    {children}
  </Button>
);

export const LinkButton = ({ className, ...props }: ButtonProps) => (
  <Button
    color="inherit"
    variant="text"
    className={cn(
      "min-w-0 !p-0 text-primary hover:bg-transparent hover:text-primary-dark hover:underline",
      className,
    )}
    {...props}
  />
);
