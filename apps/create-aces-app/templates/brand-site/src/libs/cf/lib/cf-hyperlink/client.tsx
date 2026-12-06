"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById } from "@aces/types";

import { CfHyperlinkUI } from "./ui";
import { fetchHyperlinkData } from "./services";
import { HyperlinkSkeleton } from "./skeleton";

export interface CfHyperlinkClientProps extends CfFetchById {
  alignment?: string;
}

/** Client component (Draft Mode / Live Preview). */
export const CfHyperlinkClient = ({
  id,
  preview,
  lang,
  alignment,
}: CfHyperlinkClientProps) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchHyperlinkData(id, preview, lang)
      .then(setData)
      .catch((err) => {
        console.error("Client fetch failed:", err);
      });
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);

  if (!updatedData) return <HyperlinkSkeleton />;

  return (
    <CfHyperlinkUI
      internalTitle={updatedData.internalTitle}
      ntExperiencesCollection={updatedData.ntExperiencesCollection}
      link={updatedData.link}
      title={updatedData.title}
      __typename={updatedData.__typename}
      alignment={alignment}
      id={updatedData.sys?.id ?? id}
      lang={lang}
      preview={preview}
    />
  );
};
