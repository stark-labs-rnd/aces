import "server-only";

import type { CfFetchById } from "@aces/types";

import { CfHyperlinkUI } from "./ui";
import { fetchHyperlinkData } from "./services";
import { HyperlinkSkeleton } from "./skeleton";

export interface CfHyperlinkServerProps extends CfFetchById {
  alignment?: string;
}

export const CfHyperlinkServer = async ({
  id,
  preview,
  lang,
  alignment,
}: CfHyperlinkServerProps) => {
  let data;

  try {
    data = await fetchHyperlinkData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <HyperlinkSkeleton />;
  }

  if (!data) {
    return <HyperlinkSkeleton />;
  }

  return (
    <CfHyperlinkUI
      internalTitle={data.internalTitle}
      ntExperiencesCollection={data.ntExperiencesCollection}
      link={data.link}
      title={data.title}
      __typename={data.__typename}
      alignment={alignment}
      id={data.sys.id}
      lang={lang}
      preview={preview}
    />
  );
};
