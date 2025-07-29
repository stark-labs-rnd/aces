"use client";

import { useEffect, useState } from "react";

import { CfFetchById } from "@aces/types";

import { fetchImageOverlayHero } from "./services";
import { CfImageOverlayHeroSkeleton } from "./skeleton";
import { CfImageOverlayHeroUI } from "./ui";

export const CfImageOveralyHeroClient = ({
  id,
  preview,
  lang,
}: CfFetchById) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchImageOverlayHero(id, preview, lang)
      .then(setData)
      .catch((err) => {
        console.error("Client fetch failed:", err);
      });
  }, [id, preview, lang]);

  if (!data) return <CfImageOverlayHeroSkeleton />;
  console.log(data);

  return (
    <CfImageOverlayHeroUI
      internalTitle={data.internalTitle}
      headline={data.headline}
      subhead={data.subhead}
      buttonsCollection={data.buttonsCollection}
      image={data.image}
      fullOverlay={data.fullOverlay}
      slim={data.slim}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
