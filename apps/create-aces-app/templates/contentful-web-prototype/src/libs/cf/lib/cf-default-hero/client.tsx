"use client";

import { useEffect, useState } from "react";

import { CfFetchById } from "@aces/types";

import { fetchDefaultHeroData } from "./services";
import { CfDefaultHeroSkeleton } from "./skeleton";
import { CfDefaultHeroUI } from "./ui";

export const CfDefaultHeroClient = ({ id, preview, lang }: CfFetchById) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchDefaultHeroData(id, preview, lang)
      .then(setData)
      .catch((err) => {
        console.error("Client fetch failed:", err);
      });
  }, [id, preview, lang]);

  if (!data) return <CfDefaultHeroSkeleton />;
  console.log(data);

  return (
    <CfDefaultHeroUI
      internalTitle={data.internalTitle}
      headline={data.headline}
      subhead={data.subhead}
      media={data.media}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
