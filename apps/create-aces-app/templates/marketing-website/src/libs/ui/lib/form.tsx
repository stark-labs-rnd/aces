import React from "react";

import type { CustomCssProps, Size } from "@aces/types";

import { cn, renderSx } from "./system";

interface FormControlProps {
  variant?: "outlined" | "standard" | "filled";
  size?: Size;
  fullWidth?: boolean;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function FormControl({
  fullWidth,
  style,
  className,
  children,
}: FormControlProps) {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <div
        className={cn(
          "relative m-0 inline-flex min-w-0 flex-col border-0 p-0 align-top",
          fullWidth && "w-full",
          sxClass,
          className,
        )}
      >
        {children}
      </div>
    </>
  );
}

