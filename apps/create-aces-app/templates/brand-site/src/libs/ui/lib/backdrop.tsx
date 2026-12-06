import React from "react";

import { Box } from "./box";
import { cn } from "./system";

interface BackdropProps {
  /** dark: dim scrim; light: frosted (skin: data-variant). */
  mode?: "light" | "dark";
  component?: React.ElementType;
  open: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  invisible?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Full-screen layer. data-state open|closed; colors in skin/overlays.css. */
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
    data-slot="backdrop"
    data-variant={invisible ? "invisible" : mode}
    data-state={open ? "open" : "closed"}
    data-open={open ? "" : undefined}
    aria-hidden
    onClick={onClick}
    className={cn(
      "fixed inset-0 -z-1 flex items-center justify-center transition-opacity duration-200 [-webkit-tap-highlight-color:transparent]",
      open ? "opacity-100" : "pointer-events-none invisible opacity-0",
      className,
    )}
    style={style}
  >
    {children}
  </Box>
);
