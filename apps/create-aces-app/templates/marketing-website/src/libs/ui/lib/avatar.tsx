"use client";

import React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { cn, renderSx } from "./system";

interface AvatarProps {
  image?: string;
  alt?: string;
  size?: number;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function Avatar({
  image,
  alt,
  children,
  size = 40,
  style,
  className,
}: AvatarProps) {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <BaseAvatar.Root
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-grey-400 text-xl text-white select-none",
          sxClass,
          className,
        )}
        style={{ width: size, height: size }}
      >
        {image && (
          <BaseAvatar.Image
            src={image}
            alt={alt}
            className="size-full object-cover"
          />
        )}
        <BaseAvatar.Fallback>{children ?? alt?.charAt(0)}</BaseAvatar.Fallback>
      </BaseAvatar.Root>
    </>
  );
}

interface AvatarGroupProps {
  max?: number;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function AvatarGroup({
  max = 5,
  children,
  style,
  className,
}: AvatarGroupProps) {
  const items = React.Children.toArray(children);
  const extra = items.length - max;
  const shown = extra > 0 ? items.slice(0, max - 1) : items;
  return (
    <Box
      display="flex"
      className={cn(
        "flex-row-reverse justify-end [&>*]:-ml-2 [&>*]:border-2 [&>*]:border-white [&>*:last-child]:ml-0",
        className,
      )}
      style={style}
    >
      {extra > 0 && <Avatar>{`+${extra + 1}`}</Avatar>}
      {shown.reverse()}
    </Box>
  );
}
