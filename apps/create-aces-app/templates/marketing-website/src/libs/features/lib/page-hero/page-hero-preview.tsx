import { defaultLocale } from "@aces/i18n";
import { cfClientComponents } from "@aces/cf/registry/client";

import { PageHeroProps } from "./page-hero-types";

/** Renders the page hero via the component registry (src/libs/cf/registry). */
export const PreviewPageHero = ({
  item,
  preview = false,
  lang = defaultLocale,
}: PageHeroProps) => {
  if (item === null) {
    return null;
  }

  const Component = item?.__typename
    ? cfClientComponents[item.__typename]
    : undefined;
  if (!Component) return null;

  return <Component id={item?.sys?.id || ""} preview={preview} lang={lang} />;
};
