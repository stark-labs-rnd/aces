import React from "react";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface DividerProps {
  orientation?: "horizontal" | "vertical";
  flexItem?: boolean;
  margin?: ResponsiveSpacing;
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  style?: CustomCssProps;
  className?: string;
}

export function Divider({
  orientation = "horizontal",
  flexItem,
  margin,
  marginY,
  marginX,
  style,
  className,
}: DividerProps) {
  return (
    <Box
      component="hr"
      role="separator"
      aria-orientation={orientation}
      margin={margin ?? 0}
      marginY={marginY}
      marginX={marginX}
      className={cn(
        "shrink-0 border-0 border-solid border-divider",
        orientation === "vertical"
          ? cn("h-auto border-r", flexItem ? "self-stretch" : "h-full")
          : "border-b",
        className,
      )}
      style={style}
    />
  );
}
