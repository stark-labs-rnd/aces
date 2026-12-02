import "server-only";

import type { CfFetchById } from "@aces/types";

import { fetchHero } from "./services";
import { CfHero } from "./render";
import { HeroSkeleton } from "./skeleton";

export const CfHeroServer = async ({ id, preview, lang }: CfFetchById) => {
  let data;

  try {
    data = await fetchHero(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <HeroSkeleton />;
  }

  if (!data) {
    return <HeroSkeleton />;
  }

  return (
    <CfHero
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
