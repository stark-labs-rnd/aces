import "server-only";

import type { CfFetchById, Nested } from "@aces/types";

import { CfVideoUI } from "./ui";
import { fetchVideoData } from "./services";
import { VideoSkeleton } from "./skeleton";

export interface CfVideoServerProps extends CfFetchById, Nested {}

export const CfVideoServer = async ({
  id,
  preview,
  lang,
  nested,
}: CfVideoServerProps) => {
  let data;
  try {
    data = await fetchVideoData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <VideoSkeleton />;
  }
  if (!data) return <VideoSkeleton />;

  return (
    <CfVideoUI {...data} nested={nested} id={id} lang={lang} preview={preview} />
  );
};
