import React from "react";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface PaperProps {
  elevation?: number;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

const SHADOWS: Record<number, string> = {
  0: "shadow-none",
  1: "shadow-[0px_2px_8px_0px_rgba(98,122,153,0.16)]",
  2: "shadow-[0px_1px_12px_rgba(0,0,0,0.15)]",
};

export function Paper({
  elevation = 1,
  style,
  className,
  children,
}: PaperProps) {
  return (
    <Box
      className={cn(
        "bg-background",
        SHADOWS[elevation] ?? SHADOWS[2],
        className,
      )}
      style={style}
    >
      {children}
    </Box>
  );
}
