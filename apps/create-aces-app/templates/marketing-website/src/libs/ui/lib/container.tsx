import React from "react";

import { Box, type BoxProps } from "./box";
import { cn } from "./system";

export interface ContainerProps extends BoxProps {
  /**
   * page: centered, max --container-page, responsive gutters (default)
   * text: centered, max --container-text (readable line length), no gutters
   * full: full width, gutters only
   */
  width?: "page" | "text" | "full";
  /** Inside another container: no max width, no gutters. */
  nested?: boolean;
}

export const Container = ({
  width = "page",
  nested = false,
  className,
  ...props
}: ContainerProps) => (
  <Box
    data-slot="container"
    className={cn(
      nested
        ? "w-full"
        : width === "text"
          ? "container-text"
          : width === "full"
            ? "container-page max-w-none"
            : "container-page",
      className,
    )}
    {...props}
  />
);
