"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById, Nested } from "@aces/types";

import { CfImageUI, CfImageCover } from "./ui";
import { fetchImageData } from "./services";
import { ImageSkeleton } from "./skeleton";

export interface CfImageClientProps extends CfFetchById, Nested {
  responsive?: boolean;
  /** Classes for the <img>. */
  className?: string;
}

export const CfImageClient = ({
  id,
  preview,
  lang,
  nested,
  responsive,
  className,
}: CfImageClientProps) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchImageData(id, preview, lang)
      .then(setData)
      .catch((err) => {
        console.error("Client fetch failed:", err);
      });
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);

  if (!updatedData) return <ImageSkeleton />;

  return (
    <CfImageUI
      internalTitle={updatedData.internalTitle}
      image={updatedData.image}
      altText={updatedData.altText}
      __typename={updatedData.__typename}
      nested={nested}
      responsive={responsive}
      className={className}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};

export interface CfImageCoverClientProps extends CfFetchById, Nested {
  /** Plain CSS width (default 100%). */
  coverWidth?: number | string;
  /** Plain CSS height; for responsive heights use className. */
  coverHeight?: number | string;
  /** Sizing classes for the cover box (e.g. "h-[320px] md:h-[580px]"). */
  className?: string;
  /** Classes for the <img>. */
  imageClassName?: string;
}

export const CfImageCoverClient = ({
  id,
  preview,
  lang,
  coverWidth = "100%",
  coverHeight,
  nested,
  className,
  imageClassName,
}: CfImageCoverClientProps) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchImageData(id, preview, lang)
      .then(setData)
      .catch((err) => {
        console.error("Client fetch failed:", err);
      });
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);

  if (!updatedData) return <ImageSkeleton />;

  return (
    <CfImageCover
      internalTitle={updatedData.internalTitle}
      image={updatedData.image}
      coverWidth={coverWidth}
      coverHeight={coverHeight}
      nested={nested}
      className={className}
      imageClassName={imageClassName}
      __typename={updatedData.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
