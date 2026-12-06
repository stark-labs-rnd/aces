import React from "react";

import { Box } from "./box";
import { cn } from "./system";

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

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  align?: "left" | "center" | "right" | "justify" | "inherit";
  variant?: Variant;
  component?: React.ElementType;
  [dataAttr: `data-${string}`]: unknown;
}

const ALIGN = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
  inherit: "",
};

/**
 * Text never sets a color: it inherits from its section (data-surface) or
 * a className (text-muted, text-on-surface, ...).
 */
const TextBase = ({
  component = "div",
  variant = "body1",
  align,
  className,
  ...props
}: TextProps) => (
  <Box
    component={component}
    className={cn(`typo-${variant}`, align && ALIGN[align], className)}
    {...props}
  />
);

export const H1 = ({ component = "h1", ...props }: TextProps) => (
  <TextBase variant="h1" component={component} {...props} />
);

export const H2 = ({ component = "h2", ...props }: TextProps) => (
  <TextBase variant="h2" component={component} {...props} />
);

export const H3 = ({ component = "h3", ...props }: TextProps) => (
  <TextBase variant="h3" component={component} {...props} />
);

export const H4 = ({ component = "h4", ...props }: TextProps) => (
  <TextBase variant="h4" component={component} {...props} />
);

export const H5 = ({ component = "h5", ...props }: TextProps) => (
  <TextBase variant="h5" component={component} {...props} />
);

export const H6 = ({ component = "h6", ...props }: TextProps) => (
  <TextBase variant="h6" component={component} {...props} />
);

export const Text = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="body1" component={component} {...props} />
);

export const Subtitle = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="subtitle1" component={component} {...props} />
);
Text.Subtitle = Subtitle;

export const SubtitleSmall = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="subtitle2" component={component} {...props} />
);
Text.SubtitleSmall = SubtitleSmall;

const Large = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="body2" component={component} {...props} />
);
Text.Large = Large;

const Small = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="caption2" component={component} {...props} />
);
Text.Small = Small;

export const ExtraSmall = ({ component = "p", ...props }: TextProps) => (
  <TextBase variant="caption" component={component} {...props} />
);
Text.ExtraSmall = ExtraSmall;
