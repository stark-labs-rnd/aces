import React from "react";

import type { CustomCssProps, PaletteMode } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface BackdropProps {
  mode?: PaletteMode;
  component?: React.ElementType;
  open: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  invisible?: boolean;
  className?: string;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const Backdrop = ({
  mode = "dark",
  component = "div",
  open,
  onClick,
  invisible = false,
  className,
  style,
  children,
}: BackdropProps) => (
  <Box
    component={component}
    aria-hidden
    onClick={onClick}
    data-open={open ? "" : undefined}
    className={cn(
      "fixed inset-0 -z-1 flex items-center justify-center transition-opacity duration-200 [-webkit-tap-highlight-color:transparent]",
      open ? "opacity-100" : "pointer-events-none invisible opacity-0",
      invisible
        ? "bg-transparent"
        : mode === "light"
          ? "bg-white/30 backdrop-blur-[20px]"
          : "bg-black/30",
      className,
    )}
    style={style}
  >
    {children}
  </Box>
);
