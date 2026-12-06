"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfImageProps } from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, Image, ImageCover, ImageFill } from "@aces/ui";

import { ImageSkeleton } from "./skeleton";

const join = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ") || undefined;

export const CfImageUI = ({
  internalTitle,
  image,
  altText = "",
  nativeImageSize,
  nested = false,
  responsive = true,
  maxWidth,
  maxHeight,
  className,
  __typename,
  id,
  lang,
}: CfImageProps & {
  /** Classes for the <img> (e.g. "size-14 rounded-full object-cover"). */
  className?: string;
}) => {
  const source = image;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="cf-image"
      className={join(
        !nested && "my-4 md:my-8",
        !nativeImageSize && nested ? "w-full" : "w-[inherit]",
      )}
    >
      <Container nested={nested}>
        {!source || !source.url ? (
          <ImageSkeleton
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "image",
              locale: lang,
            })}
          />
        ) : (
          <Image
            url={source.url}
            alt={altText}
            width={source.width}
            height={source.height}
            responsive={nativeImageSize ? false : responsive}
            maxWidth={maxWidth}
            maxHeight={maxHeight}
            className={className}
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "image",
              locale: lang,
            })}
          />
        )}
      </Container>
    </Box>
  );
};

/** CSS length: px number or any CSS length string ("100%", "60vh"). */
type Length = number | string;

export interface CfImageCoverProps extends Omit<CfImageProps, "style"> {
  /** Plain CSS width of the frame (default 100%). */
  coverWidth?: Length;
  /**
   * Plain CSS height. For responsive heights pass classes instead
   * (`className="h-[320px] md:h-[580px]"`). Default 380px when neither is set.
   */
  coverHeight?: Length;
  objectFit?: "cover" | "contain";
  /** Classes for the outer box (spacing, responsive heights). */
  className?: string;
  /** Classes for the <img> (e.g. object-position). */
  imageClassName?: string;
}

/** Fixed-height frame; radius comes from the skin (skin/media.css). */
export const CfImageCover = ({
  internalTitle,
  image,
  altText = "",
  nested = false,
  coverWidth = "100%",
  coverHeight,
  objectFit = "cover",
  className,
  imageClassName,
  __typename,
  id,
  lang,
}: CfImageCoverProps) => {
  const source = image;
  const height = coverHeight ?? (className ? undefined : "380px");

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="cf-image-cover"
      className={join(!nested && "my-4 md:my-8", className)}
      style={height !== undefined ? { height } : undefined}
    >
      <Container nested={nested} className="h-full">
        {!source || !source.url ? (
          <ImageSkeleton
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "image",
              locale: lang,
            })}
          />
        ) : (
          <ImageCover
            url={source.url}
            alt={altText}
            width={source.width}
            height={source.height}
            coverWidth={coverWidth}
            coverHeight="100%"
            objectFit={objectFit}
            className={imageClassName}
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "image",
              locale: lang,
            })}
          />
        )}
      </Container>
    </Box>
  );
};

interface CfImageFillProps extends Omit<CfImageProps, "style"> {
  containerMaxWidth?: Length;
  containerHeight?: Length;
  containerMinHeight?: Length;
  containerMaxHeight?: Length;
  /** Classes for the positioned wrapper (radius, responsive sizes). */
  className?: string;
  /** Classes for the <img>. */
  imageClassName?: string;
}

export const CfImageFill = ({
  internalTitle,
  image,
  altText = "",
  containerMaxWidth = "100%",
  containerHeight = "100%",
  containerMinHeight,
  containerMaxHeight,
  className,
  imageClassName,
  __typename,
  id,
  lang,
}: CfImageFillProps) => {
  const source = image;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="cf-image-fill"
      className={join("absolute w-full overflow-hidden", className)}
      style={{
        maxWidth: containerMaxWidth,
        height: containerHeight,
        minHeight: containerMinHeight,
        maxHeight: containerMaxHeight,
      }}
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "image",
        locale: lang,
      })}
    >
      {!source || !source.url ? (
        <ImageSkeleton />
      ) : (
        <ImageFill
          url={source.url}
          alt={altText}
          width={source.width}
          height={source.height}
          containerMaxWidth={containerMaxWidth}
          containerHeight={containerHeight}
          containerMinHeight={containerMinHeight}
          containerMaxHeight={containerMaxHeight}
          className={imageClassName}
        />
      )}
    </Box>
  );
};
