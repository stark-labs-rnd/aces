"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById } from "@aces/types";

import { CfHeroBanner, type CfHeroBannerProps } from "./render";
import { fetchHeroBannerData } from "./services";
import { HeroBannerSkeleton } from "./skeleton";

export const CfHeroBannerClient = ({ id, preview, lang }: CfFetchById) => {
  const [data, setData] = useState<CfHeroBannerProps | null>(null);

  useEffect(() => {
    fetchHeroBannerData(id, preview, lang)
      .then(setData)
      .catch((err) => console.error("Client fetch failed:", err));
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);
  if (!updatedData) return <HeroBannerSkeleton />;

  return <CfHeroBanner {...updatedData} id={id} lang={lang} preview={preview} />;
};
