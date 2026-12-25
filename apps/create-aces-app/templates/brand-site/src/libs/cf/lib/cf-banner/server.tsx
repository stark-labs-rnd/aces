import "server-only";

import type { CfFetchById } from "@aces/types";

import { CfBannerUI } from "./ui";
import { fetchBannerData } from "./services";
import { BannerSkeleton } from "./skeleton";

export const CfBannerServer = async ({ id, preview, lang }: CfFetchById) => {
  let data;

  try {
    data = await fetchBannerData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <BannerSkeleton />;
  }

  if (!data) {
    return <BannerSkeleton />;
  }

  return (
    <CfBannerUI
      internalTitle={data.internalTitle}
      headline={data.headline}
      bodyCopy={data.bodyCopy}
      button={data.button}
      buttonsCollection={data.buttonsCollection}
      theme={data.theme}
      media={data.media}
      mediaAlignment={data.mediaAlignment}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
