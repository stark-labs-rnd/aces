"use client";

import React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";

import { cn } from "./system";

interface AvatarProps {
  image?: string;
  alt?: string;
  /** Diameter in px. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Round image with an initial as fallback. Skin: [data-slot="avatar"]. */
export function Avatar({
  image,
  alt,
  children,
  size = 40,
  style,
  className,
}: AvatarProps) {
  return (
    <BaseAvatar.Root
      data-slot="avatar"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-xl select-none",
        className,
      )}
      style={{ width: size, height: size, ...style }}
    >
      {image && (
        <BaseAvatar.Image
          src={image}
          alt={alt}
          className="size-full object-cover"
        />
      )}
      <BaseAvatar.Fallback data-slot="avatar-fallback">
        {children ?? alt?.charAt(0)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
