import React from "react";

import { cn } from "./system";

export interface BoxProps extends React.HTMLAttributes<HTMLElement> {
  /** Element or component to render (default div). */
  component?: React.ElementType;
  src?: string;
  alt?: string;
  href?: string;
  target?: string;
  rel?: string;
  ref?: React.Ref<HTMLElement>;
  [dataAttr: `data-${string}`]: unknown;
}

/**
 * Polymorphic element. Style it with Tailwind classes (`className`); layout
 * classes only in framework code, looks belong to the skin.
 */
export const Box = ({ component: Component = "div", ...props }: BoxProps) => (
  <Component {...props} />
);

export const FlexBox = ({ className, ...props }: BoxProps) => (
  <Box className={cn("flex", className)} {...props} />
);

export const InlineBox = ({
  component = "span",
  className,
  ...props
}: BoxProps) => (
  <Box
    component={component}
    className={cn("inline-block", className)}
    {...props}
  />
);

export const ScrollBox = ({ className, ...props }: BoxProps) => (
  <Box
    className={cn(
      "relative flex w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      className,
    )}
    {...props}
  />
);
