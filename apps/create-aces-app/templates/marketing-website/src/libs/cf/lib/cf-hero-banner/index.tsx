import type { CfFetchById } from "@aces/types";

import { CfHeroBanner } from "./render";
import { fetchHeroBannerData } from "./services";
import { HeroBannerSkeleton } from "./skeleton";

export const CfHeroBannerServer = async ({ id, preview, lang }: CfFetchById) => {
  let data;
  try {
    data = await fetchHeroBannerData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <HeroBannerSkeleton />;
  }
  if (!data) return <HeroBannerSkeleton />;

  return <CfHeroBanner {...data} id={id} lang={lang} preview={preview} />;
};
