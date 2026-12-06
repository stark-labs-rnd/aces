"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById, Nested } from "@aces/types";

import { CfQuoteUI, type CfQuoteUIProps } from "./ui";
import { fetchQuoteData } from "./services";
import { QuoteSkeleton } from "./skeleton";

export interface CfQuoteClientProps extends CfFetchById, Nested {}

export const CfQuoteClient = ({ id, preview, lang, nested }: CfQuoteClientProps) => {
  const [data, setData] = useState<CfQuoteUIProps | null>(null);

  useEffect(() => {
    fetchQuoteData(id, preview, lang)
      .then(setData)
      .catch((err) => console.error("Client fetch failed:", err));
  }, [id, preview, lang]);

  const updatedData = useContentfulLiveUpdates(data);
  if (!updatedData) return <QuoteSkeleton />;

  return <CfQuoteUI {...updatedData} nested={nested} id={id} lang={lang} preview={preview} />;
};
