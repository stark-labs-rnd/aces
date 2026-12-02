"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById, Nested } from "@aces/types";

import { CfVideo, type CfVideoProps } from "./render";
import { fetchVideoData } from "./services";
import { VideoSkeleton } from "./skeleton";

export interface CfVideoClientProps extends CfFetchById, Nested {}

export const CfVideoClient = ({
  id,
  preview,
  lang,
  nested,
}: CfVideoClientProps) => {
  const [data, setData] = useState<CfVideoProps | null>(null);

  useEffect(() => {
    fetchVideoData(id, preview, lang)
      .then(setData)
      .catch((err) => console.error("Client fetch failed:", err));
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);
  if (!updatedData) return <VideoSkeleton />;

  return (
    <CfVideo
      {...updatedData}
      nested={nested}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
