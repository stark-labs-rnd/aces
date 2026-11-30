import React, { type CSSProperties } from "react";
import NextLink from "next/link";

import type { CustomCssProps } from "@aces/types";

import { cn, renderSx } from "./system";

type LinkColor =
  | "inherit"
  | "primary"
  | "secondary"
  | "textPrimary"
  | "textSecondary"
  | string;

export interface LinkProps {
  href: string;
  passHref?: boolean;
  stretch?: boolean;
  endIcon?: React.ReactNode;
  /** Kept for API compatibility; NextLink is always used. */
  linkComponent?: React.ElementType;
  color?: LinkColor;
  variant?:
    | "body1"
    | "body2"
    | "caption"
    | "caption2"
    | "subtitle1"
    | "subtitle2"
    | "inherit";
  underline?: "none" | "hover" | "always";
  "aria-label"?: string;
  target?: string;
  rel?: string;
  className?: string;
  style?: CustomCssProps;
  children: React.ReactNode;
  ref?: React.Ref<HTMLAnchorElement>;
  onMouseEnter?: (
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) => void;
  onMouseLeave?: (
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) => void;
}

const COLORS: Record<string, string> = {
  inherit: "text-inherit",
  primary: "text-primary",
  secondary: "text-secondary",
  textPrimary: "text-text",
  textSecondary: "text-text-secondary",
};

const UNDERLINE = {
  none: "no-underline",
  hover: "no-underline hover:underline",
  always: "underline",
};

export const Link = ({
  href,
  target,
  stretch,
  color = "inherit",
  variant = "body1",
  underline = "none",
  endIcon,
  className,
  style,
  children,
  rel,
  ref,
  "aria-label": ariaLabel,
  onMouseEnter,
  onMouseLeave,
}: LinkProps) => {
  const { className: sxClass, styles } = renderSx(
    COLORS[color] ? style : [{ color }, style],
  );
  return (
    <>
      {styles}
      <NextLink
        ref={ref}
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center gap-2",
          stretch ? "static" : "relative",
          variant !== "inherit" && `typo-${variant}`,
          COLORS[color],
          UNDERLINE[underline],
          sxClass,
          className,
        )}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <span className="absolute inset-0 z-[1]" />
        {children}
        {endIcon && <span className="inline-flex items-center">{endIcon}</span>}
      </NextLink>
    </>
  );
};

export const LinkWrapper = ({
  href,
  passHref,
  children,
  style,
  target,
  rel,
  ref,
  className,
}: LinkProps) => (
  <NextLink
    href={href}
    passHref={passHref}
    ref={ref}
    target={target}
    rel={rel}
    className={className}
    style={style as CSSProperties}
  >
    {children}
  </NextLink>
);
