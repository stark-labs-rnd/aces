import React from "react";
import NextLink from "next/link";

import { cn } from "./system";

export interface LinkProps {
  href: string;
  passHref?: boolean;
  /** Stretch the click target over the nearest positioned ancestor (cards). */
  stretch?: boolean;
  endIcon?: React.ReactNode;
  /**
   * inherit: the surrounding text color (default)
   * link:    the link color (--color-link)
   * muted:   secondary text
   */
  tone?: "inherit" | "link" | "muted";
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
  style?: React.CSSProperties;
  children: React.ReactNode;
  ref?: React.Ref<HTMLAnchorElement>;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onMouseEnter?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onMouseLeave?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  [dataAttr: `data-${string}`]: unknown;
}

const TONE = {
  inherit: "text-inherit",
  link: "text-link",
  muted: "text-muted",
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
  tone = "inherit",
  variant = "body1",
  underline = "none",
  endIcon,
  className,
  children,
  rel,
  passHref: _passHref,
  ...props
}: LinkProps) => (
  <NextLink
    data-slot="link"
    data-variant={tone}
    href={href}
    target={target}
    rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
    className={cn(
      "inline-flex items-center gap-2",
      stretch ? "static" : "relative",
      variant !== "inherit" && `typo-${variant}`,
      TONE[tone],
      UNDERLINE[underline],
      className,
    )}
    {...props}
  >
    {stretch && <span className="absolute inset-0 z-[1]" />}
    {children}
    {endIcon && <span className="inline-flex items-center">{endIcon}</span>}
  </NextLink>
);

/** Plain NextLink wrapper (no styling) for wrapping custom content. */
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
    style={style}
  >
    {children}
  </NextLink>
);
