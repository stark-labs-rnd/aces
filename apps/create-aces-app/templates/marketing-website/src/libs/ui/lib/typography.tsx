import React from "react";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { cn, type Responsive } from "./system";

type Variant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "caption"
  | "caption2";

interface TextBaseProps {
  align?: "left" | "center" | "right" | "justify" | "inherit";
  color?: string;
  variant?: Variant;
  component?: React.ElementType;
  fontWeight?: Responsive<number | string>;
  letterSpacing?: Responsive<number | string>;
  lineHeight?: Responsive<number | string>;
  marginTop?: Responsive<number | string>;
  marginBottom?: Responsive<number | string>;
  id?: string;
  className?: string;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

const TextBase = ({
  component = "div",
  variant = "body1",
  align,
  className,
  ...props
}: TextBaseProps) => (
  <Box
    component={component}
    textAlign={align && align !== "inherit" ? align : undefined}
    className={cn(`typo-${variant}`, className)}
    {...props}
  />
);

export const H1 = ({ component = "h1", ...props }: TextBaseProps) => (
  <TextBase variant="h1" component={component} {...props} />
);

export const H2 = ({ component = "h2", ...props }: TextBaseProps) => (
  <TextBase variant="h2" component={component} {...props} />
);

export const H3 = ({ component = "h3", ...props }: TextBaseProps) => (
  <TextBase variant="h3" component={component} {...props} />
);

export const H4 = ({ component = "h4", ...props }: TextBaseProps) => (
  <TextBase variant="h4" component={component} {...props} />
);

export const H5 = ({ component = "h5", ...props }: TextBaseProps) => (
  <TextBase variant="h5" component={component} {...props} />
);

export const H6 = ({ component = "h6", ...props }: TextBaseProps) => (
  <TextBase variant="h6" component={component} {...props} />
);

export const Text = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="body1" component={component} {...props} />
);

export const Subtitle = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="subtitle1" component={component} {...props} />
);
Text.Subtitle = Subtitle;

export const SubtitleSmall = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="subtitle2" component={component} {...props} />
);
Text.SubtitleSmall = SubtitleSmall;

const Large = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="body2" component={component} {...props} />
);
Text.Large = Large;

const Small = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="caption2" component={component} {...props} />
);
Text.Small = Small;

export const ExtraSmall = ({ component = "p", ...props }: TextBaseProps) => (
  <TextBase variant="caption" component={component} {...props} />
);
Text.ExtraSmall = ExtraSmall;
