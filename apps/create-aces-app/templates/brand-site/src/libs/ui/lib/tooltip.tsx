"use client";

import React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";

import { cn } from "./system";

type Placement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

interface TooltipProps {
  title: React.ReactNode;
  placement?: Placement;
  /** px number or "none" (default). */
  maxWidth?: number | "none";
  /** Classes / styles for the popup. */
  className?: string;
  style?: React.CSSProperties;
  /** A single element that receives the trigger props. */
  children: React.ReactElement;
}

/**
 * Hover/focus label. The popup is an inverse surface (dark chip, light
 * text), so it reads the same anywhere. Hook: [data-slot="tooltip"]
 * (data-side). Looks: skin/tooltip.css.
 */
export function Tooltip({
  title,
  placement = "bottom",
  maxWidth = "none",
  className,
  style,
  children,
}: TooltipProps) {
  const [side, align] = placement.split("-") as [
    "top" | "bottom" | "left" | "right",
    "start" | "end" | undefined,
  ];

  if (!title) return children;

  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger
        render={children as React.ReactElement<Record<string, unknown>>}
      />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          align={align ?? "center"}
          sideOffset={14}
          className="z-[1500]"
        >
          <BaseTooltip.Popup
            data-slot="tooltip"
            data-surface="inverse"
            className={cn(
              "px-2 py-1 text-[0.6875rem] leading-[1.4em] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
              className,
            )}
            style={{ maxWidth, ...style }}
          >
            {title}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
