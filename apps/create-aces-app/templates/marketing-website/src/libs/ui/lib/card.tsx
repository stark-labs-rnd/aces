import React, { type CSSProperties } from "react";

import type {
  CustomCssProps,
  ImageSize,
  ResponsiveSpacing,
  Spacing,
} from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface CardProps {
  id?: string;
  component?: React.ElementType;
  raised?: boolean;
  borderRadius?: CSSProperties["borderRadius"];
  fullWidth?: boolean;
  fullHeight?: boolean;
  style?: CustomCssProps;
  className?: string;
  children: React.ReactNode;
}

export const Card = ({
  raised = false,
  borderRadius,
  fullWidth = true,
  fullHeight = false,
  className,
  style,
  ...props
}: CardProps) => (
  <Box
    display="flex"
    flexDirection="column"
    className={cn(
      "overflow-hidden rounded-[2.5px] bg-background text-text",
      raised
        ? "shadow-[0px_5px_5px_-3px_rgba(0,0,0,0.2),0px_8px_10px_1px_rgba(0,0,0,0.14),0px_3px_14px_2px_rgba(0,0,0,0.12)]"
        : "shadow-[0px_2px_8px_0px_rgba(98,122,153,0.16)]",
      fullWidth ? "w-full" : "w-auto",
      fullHeight ? "h-full" : "h-auto",
      className,
    )}
    style={[{ borderRadius }, style] as CustomCssProps}
    {...props}
  />
);

interface CardMediaProps {
  component?: React.ElementType;
  alt?: string;
  image: string;
  imageSize?: ImageSize;
  height?: ResponsiveSpacing;
  style?: CustomCssProps;
}

const CardMedia = ({
  component = "img",
  alt,
  image,
  imageSize = "fill",
  height = "260px",
  style,
}: CardMediaProps) => (
  <Box
    component={component}
    alt={alt}
    src={image}
    className={cn(
      "block w-full",
      imageSize === "native" ? "w-auto object-none" : "object-cover",
    )}
    style={
      [
        style,
        { height: imageSize !== "native" ? height : "auto" },
      ] as CustomCssProps
    }
  />
);
Card.Media = CardMedia;

interface CardContentProps {
  paddingX?: Spacing;
  paddingY?: Spacing;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

const CardContent = ({
  style,
  paddingX,
  paddingY,
  className,
  children,
}: CardContentProps) => (
  <Box
    className={cn("m-0 w-full flex-1 p-4 last:pb-6", className)}
    paddingX={paddingX}
    paddingY={paddingY}
    style={style}
  >
    {children}
  </Box>
);
Card.Content = CardContent;

interface CardActionsProps {
  marginX?: Spacing;
  marginY?: Spacing;
  marginTop?: Spacing;
  marginBottom?: Spacing;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

const CardActions = ({ className, ...props }: CardActionsProps) => (
  <Box
    display="flex"
    alignItems="center"
    className={cn("gap-2 p-2", className)}
    {...props}
  />
);
Card.Actions = CardActions;

const CardActionArea = ({ children }: { children: React.ReactNode }) => (
  <a className="block w-full cursor-pointer text-inherit hover:bg-black/[0.04]">
    {children}
  </a>
);
Card.ActionArea = CardActionArea;
