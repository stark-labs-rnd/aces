import React from "react";

import { containerPadding } from "@aces/theme";

import { Box, type BoxProps } from "./box";
import { mergeSx } from "./system";

type MaxWidth = "xs" | "sm" | "md" | "lg" | "xl" | "xxl" | false;

interface ContainerProps extends Omit<BoxProps, "maxWidth"> {
  noPadding?: boolean;
  smallPadding?: boolean;
  nested?: boolean;
  disableGutters?: boolean;
  maxWidth?: MaxWidth;
}

const MAX: Record<Exclude<MaxWidth, false>, string> = {
  xs: "444px",
  sm: "600px",
  md: "960px",
  lg: "1080px",
  xl: "1440px",
  xxl: "1920px",
};

export const Container = ({
  nested = false,
  disableGutters = nested,
  noPadding = nested,
  maxWidth = nested ? false : "xl",
  smallPadding = false,
  style,
  ...props
}: ContainerProps) => {
  // ACES padding unless noPadding; otherwise the legacy MUI default gutters
  // (16px / 24px) unless disableGutters.
  const pad = !noPadding
    ? smallPadding
      ? containerPadding.sm
      : containerPadding
    : !disableGutters
      ? { xs: 4, sm: 6 }
      : undefined;
  const gutters = pad ? { paddingLeft: pad, paddingRight: pad } : {};

  return (
    <Box
      style={mergeSx(
        {
          width: "100%",
          marginLeft: "auto",
          marginRight: "auto",
          boxSizing: "border-box",
          display: "block",
          flexDirection: "column",
          ...(maxWidth ? { maxWidth: MAX[maxWidth] } : {}),
        },
        gutters,
        style,
      )}
      {...props}
    />
  );
};
