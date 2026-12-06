import React from "react";

import type { Shape } from "@aces/types";

import { cn } from "./system";

/**
 * tone    action:  the action color (default)
 *         inherit: the surrounding text color (icons on dark/accent bands)
 * variant standard (icon only) | contained (tinted fill) | outlined (ring)
 *
 * shape   circular | rounded | square | rectangular (radius in the skin)
 *
 * The icon is always currentColor. Looks: skin/icon-button.css
 * ([data-slot="icon-button"][data-variant][data-tone][data-shape]).
 */
export type IconButtonTone = "action" | "inherit";
export type IconButtonVariant = "standard" | "contained" | "outlined";

const SIZE = { small: "p-2", medium: "p-3", large: "p-[26px]" };

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: IconButtonTone;
  size?: "small" | "medium" | "large";
  variant?: IconButtonVariant;
  shape?: Shape | "rectangular";
  ref?: React.Ref<HTMLButtonElement>;
  [dataAttr: `data-${string}`]: unknown;
}

export const IconButton = ({
  tone = "action",
  size = "medium",
  shape = "circular",
  variant = "standard",
  className,
  type = "button",
  ...props
}: IconButtonProps) => (
  <button
    data-slot="icon-button"
    data-variant={variant}
    data-tone={tone}
    data-size={size}
    data-shape={shape}
    type={type}
    className={cn(
      "inline-flex cursor-pointer items-center justify-center disabled:pointer-events-none disabled:opacity-50",
      SIZE[size],
      className,
    )}
    {...props}
  />
);
