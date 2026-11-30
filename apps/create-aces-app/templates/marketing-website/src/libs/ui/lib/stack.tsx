import React from "react";

import type { CustomCssProps, ResponsiveStyleValue } from "@aces/types";

import { FlexBox } from "./box";

interface StackProps {
  direction?: ResponsiveStyleValue<
    "row" | "row-reverse" | "column" | "column-reverse"
  >;
  spacing?: ResponsiveStyleValue<number | string>;
  divider?: React.ReactNode;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function Stack({
  direction = "column",
  spacing,
  divider,
  style,
  className,
  children,
}: StackProps) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <FlexBox
      flexDirection={direction}
      gap={spacing}
      style={style}
      className={className}
    >
      {divider
        ? items.flatMap((child, i) =>
            i === 0
              ? [child]
              : [
                  <React.Fragment key={`divider-${i}`}>
                    {divider}
                  </React.Fragment>,
                  child,
                ],
          )
        : items}
    </FlexBox>
  );
}
