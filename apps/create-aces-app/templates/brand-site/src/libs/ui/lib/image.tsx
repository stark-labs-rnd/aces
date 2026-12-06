import React from "react";
import NextImage from "next/image";

import { cn } from "./system";

type ImageFormat = "jpg" | "png" | "webp" | "gif" | "avif";

/** CSS length: px number or any CSS length string ("100%", "60vh"). */
type Length = number | string;

interface BaseImageProps {
  url: string;
  width: number;
  height: number;
  alt?: string;
  fill?: boolean;
  disableImageApi?: boolean;
  format?: ImageFormat;
  intrinsicWidth?: number;
  /** Classes for the <img> (spacing, object-position, radius via skin). */
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
}

/** next/image + the Contentful Images API (format, width). */
export const BaseImage = ({
  alt,
  url,
  format = "webp",
  disableImageApi = false,
  intrinsicWidth,
  ...props
}: BaseImageProps & { style?: React.CSSProperties }) => {
  const maxWidth = 1800;
  const widthParam = intrinsicWidth
    ? `w=${Math.min(intrinsicWidth, maxWidth)}`
    : `w=${maxWidth}`;
  const formatParam = format ? `fm=${format}` : "";
  const queryParams = [formatParam, widthParam].filter(Boolean).join("&");
  const imageApiParams = queryParams ? `?${queryParams}` : "";
  const urlWithParams = url + imageApiParams;

  return (
    <NextImage
      src={imageApiParams && !disableImageApi ? urlWithParams : url}
      alt={alt || ""}
      {...props}
    />
  );
};

interface ImageProps extends BaseImageProps {
  maxWidth?: Length;
  maxHeight?: Length;
  /** Full width of the container, height auto. */
  responsive?: boolean;
}

/** Block image at its intrinsic size (capped at 100%), or responsive. */
export const Image = ({
  url,
  alt,
  format,
  width,
  maxWidth,
  maxHeight,
  responsive,
  className,
  ...props
}: ImageProps) => (
  <BaseImage
    data-slot="image"
    alt={alt ? alt : ""}
    url={url}
    format={format}
    width={width}
    intrinsicWidth={width}
    className={cn("block", responsive && "h-auto w-full", className)}
    style={{
      maxWidth: maxWidth ? maxWidth : "100%",
      maxHeight: maxHeight ? maxHeight : "none",
    }}
    {...props}
  />
);

interface ImageFillProps extends BaseImageProps {
  containerMaxWidth?: Length;
  containerHeight?: Length;
  containerMinHeight?: Length;
  containerMaxHeight?: Length;
  /** Classes for the positioned wrapper (responsive heights, spacing). */
  containerClassName?: string;
}

/** Absolutely positioned cover image filling its (positioned) parent. */
export const ImageFill = ({
  format,
  width,
  containerMaxWidth,
  containerHeight,
  containerMinHeight,
  containerMaxHeight,
  containerClassName,
  className,
  ...props
}: ImageFillProps) => (
  <div
    data-slot="image-fill"
    className={cn("absolute w-full overflow-hidden", containerClassName)}
    style={{
      maxWidth: containerMaxWidth || "100%",
      height: containerHeight || "100%",
      minHeight: containerMinHeight,
      maxHeight: containerMaxHeight,
    }}
  >
    <BaseImage
      format={format}
      width={width}
      intrinsicWidth={width}
      className={cn("absolute inset-0 size-full object-cover", className)}
      {...props}
    />
  </div>
);

interface ImageCoverProps extends BaseImageProps {
  coverWidth?: Length;
  coverHeight?: Length;
  objectFit?: "cover" | "contain";
  /** Classes for the wrapper (radius, spacing, responsive sizes). */
  containerClassName?: string;
}

/** Fixed-size frame with the image covering (or contained in) it. */
export const ImageCover = ({
  format,
  width,
  coverWidth = "100%",
  coverHeight = "380px",
  objectFit = "cover",
  containerClassName,
  className,
  ...props
}: ImageCoverProps) => (
  <div
    data-slot="image-cover"
    className={cn("relative top-0 left-0 overflow-hidden", containerClassName)}
    style={{ width: coverWidth, height: coverHeight }}
  >
    <BaseImage
      format={format}
      width={width}
      intrinsicWidth={width}
      className={cn(
        "absolute inset-0 size-full",
        objectFit === "contain" ? "object-contain" : "object-cover",
        className,
      )}
      {...props}
    />
  </div>
);
