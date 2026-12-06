import React from "react";

import { cn } from "./system";

interface DividerProps {
  orientation?: "horizontal" | "vertical";
  flexItem?: boolean;
  /** Spacing via classes (my-6, mx-4). */
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Hairline in the surface's border color (readable in Unstyled). The skin
 * retunes its tone via --color-border on [data-slot="divider"].
 */
export function Divider({
  orientation = "horizontal",
  flexItem,
  style,
  className,
}: DividerProps) {
  return (
    <hr
      data-slot="divider"
      data-orientation={orientation}
      role="separator"
      aria-orientation={orientation}
      className={cn(
        "m-0 shrink-0 border-0 border-solid border-border",
        orientation === "vertical"
          ? cn("h-auto border-r", flexItem ? "self-stretch" : "h-full")
          : "border-b",
        className,
      )}
      style={style}
    />
  );
}
