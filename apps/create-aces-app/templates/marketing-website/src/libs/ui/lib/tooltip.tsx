"use client";

import React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";

import type { CustomCssProps } from "@aces/types";

import { cn, renderSx } from "./system";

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
  maxWidth?: number | "none";
  style?: CustomCssProps;
  /** A single element that receives the trigger props. */
  children: React.ReactElement;
}

export function Tooltip({
  title,
  placement = "bottom",
  maxWidth = "none",
  style,
  children,
}: TooltipProps) {
  const [side, align] = placement.split("-") as [
    "top" | "bottom" | "left" | "right",
    "start" | "end" | undefined,
  ];
  const { className, styles } = renderSx([{ maxWidth }, style]);

  if (!title) return children;

  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger
        render={children as React.ReactElement<Record<string, unknown>>}
      />
      <BaseTooltip.Portal>
        {styles}
        <BaseTooltip.Positioner
          side={side}
          align={align ?? "center"}
          sideOffset={14}
          className="z-[1500]"
        >
          <BaseTooltip.Popup
            className={cn(
              "max-w-[300px] rounded-[4px] bg-black px-2 py-1 text-[0.6875rem] font-medium leading-[1.4em] text-white transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
              className,
            )}
          >
            {title}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
