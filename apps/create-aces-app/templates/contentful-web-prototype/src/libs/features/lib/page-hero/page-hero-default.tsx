import { defaultLocale } from "@aces/i18n";
import { CfDefaultHero, CfImageOverlayHero } from "@aces/cf";

import { PageHeroProps } from "./page-hero-types";

export const DefaultPageHero = ({
  item,
  preview = false,
  lang = defaultLocale,
}: PageHeroProps) => {
  if (item === null) {
    return null;
  }

  switch (item.__typename) {
    case "DefaultHero":
      return (
        <CfDefaultHero
          render="server"
          id={item?.sys?.id || ""}
          preview={preview}
          lang={lang}
        />
      );
    case "ImageOverlayHero":
      return (
        <CfImageOverlayHero
          render="server"
          id={item?.sys?.id || ""}
          preview={preview}
          lang={lang}
        />
      );
    default:
      return null;
  }
};
