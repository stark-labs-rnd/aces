import React from "react";

import type { CustomCssProps } from "@aces/types";

import { cn, mergeSx, renderSx, splitSystemProps } from "./system";
import type { SystemProps } from "./system";

type ElementProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "style" | "color" | keyof SystemProps
>;

export interface BoxProps extends SystemProps, ElementProps {
  component?: React.ElementType;
  /** sx-style object (responsive values, nested selectors, palette paths). */
  style?: CustomCssProps;
  src?: string;
  alt?: string;
  href?: string;
  target?: string;
  rel?: string;
  ref?: React.Ref<HTMLElement>;
  [dataAttr: `data-${string}`]: unknown;
}

/**
 * Polymorphic layout primitive. Accepts MUI-style system props and an sx-style
 * `style` object for compatibility; new code should use `className`.
 */
export const Box = ({
  component: Component = "div",
  style,
  className,
  ...props
}: BoxProps) => {
  const [systemSx, rest] = splitSystemProps(props);
  const { className: sxClass, styles } = renderSx(mergeSx(systemSx, style));
  return (
    <>
      {styles}
      <Component className={cn(sxClass, className)} {...rest} />
    </>
  );
};

export const FlexBox = ({ style, ...props }: BoxProps) => (
  <Box display="flex" style={style} {...props} />
);

export const InlineBox = ({ component = "span", ...props }: BoxProps) => (
  <Box display="inline-block" component={component} {...props} />
);

export const ScrollBox = ({
  alignItems = "center",
  className,
  ...props
}: BoxProps) => (
  <Box
    display="flex"
    alignItems={alignItems}
    className={cn(
      "relative w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      className,
    )}
    {...props}
  />
);
