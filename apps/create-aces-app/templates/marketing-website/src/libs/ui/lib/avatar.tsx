"use client";

import React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";

import type { CustomCssProps } from "@aces/types";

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

