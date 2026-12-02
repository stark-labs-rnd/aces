import "server-only";

import type { CfFetchById, Nested } from "@aces/types";

import { CfImage, CfImageCover } from "./render";
import { fetchImageData } from "./services";
import { ImageSkeleton } from "./skeleton";

export interface CfImageServerProps extends CfFetchById, Nested {
  responsive?: boolean;
  /** Classes for the <img>. */
  className?: string;
}

export const CfImageServer = async ({
  id,
  preview,
  lang,
  nested,
  responsive,
  className,
}: CfImageServerProps) => {
  let data;

  try {
    data = await fetchImageData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <ImageSkeleton />;
  }

  if (!data) {
    return <ImageSkeleton />;
  }

  return (
    <CfImage
      internalTitle={data.internalTitle}
      image={data.image}
      altText={data.altText}
      __typename={data.__typename}
      nested={nested}
      responsive={responsive}
      className={className}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};

export interface CfImageCoverServerProps extends CfFetchById, Nested {
  /** Plain CSS width (default 100%). */
  coverWidth?: number | string;
  /** Plain CSS height; for responsive heights use className. */
  coverHeight?: number | string;
  /** Sizing classes for the cover box (e.g. "h-[320px] md:h-[580px]"). */
  className?: string;
  /** Classes for the <img>. */
  imageClassName?: string;
}

export const CfImageCoverServer = async ({
  id,
  preview,
  lang,
  coverWidth = "100%",
  coverHeight,
  nested,
  className,
  imageClassName,
}: CfImageCoverServerProps) => {
  let data;

  try {
    data = await fetchImageData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <ImageSkeleton />;
  }

  if (!data) {
    return <ImageSkeleton />;
  }

  return (
    <CfImageCover
      internalTitle={data.internalTitle}
      image={data.image}
      coverWidth={coverWidth}
      coverHeight={coverHeight}
      nested={nested}
      className={className}
      imageClassName={imageClassName}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
