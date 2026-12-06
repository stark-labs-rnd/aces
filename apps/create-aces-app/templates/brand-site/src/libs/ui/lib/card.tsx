import React from "react";

import type { ImageSize } from "@aces/types";

import { Box, type BoxProps } from "./box";
import { cn } from "./system";

interface CardProps extends BoxProps {
  /** Stronger elevation (skin: [data-variant="raised"]). */
  raised?: boolean;
  fullWidth?: boolean;
  fullHeight?: boolean;
}

export const Card = ({
  raised = false,
  fullWidth = true,
  fullHeight = false,
  className,
  ...props
}: CardProps) => (
  <Box
    data-slot="card"
    data-variant={raised ? "raised" : "default"}
    className={cn(
      "flex flex-col overflow-hidden",
      fullWidth ? "w-full" : "w-auto",
      fullHeight ? "h-full" : "h-auto",
      className,
    )}
    {...props}
  />
);

interface CardMediaProps {
  alt?: string;
  image: string;
  imageSize?: ImageSize;
  className?: string;
}

/** Default height 260px; override with a class (h-48, aspect-video). */
const CardMedia = ({
  alt = "",
  image,
  imageSize = "fill",
  className,
}: CardMediaProps) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    data-slot="card-media"
    alt={alt}
    src={image}
    className={cn(
      "block w-full",
      imageSize === "native"
        ? "h-auto w-auto object-none"
        : "h-[260px] object-cover",
      className,
    )}
  />
);
Card.Media = CardMedia;

const CardContent = ({ className, ...props }: BoxProps) => (
  <Box
    data-slot="card-content"
    className={cn("m-0 w-full flex-1 p-4 last:pb-6", className)}
    {...props}
  />
);
Card.Content = CardContent;

const CardActions = ({ className, ...props }: BoxProps) => (
  <Box
    data-slot="card-actions"
    className={cn("flex items-center gap-2 p-2", className)}
    {...props}
  />
);
Card.Actions = CardActions;

const CardActionArea = ({ children }: { children: React.ReactNode }) => (
  <a data-slot="card-action-area" className="block w-full cursor-pointer">
    {children}
  </a>
);
Card.ActionArea = CardActionArea;
