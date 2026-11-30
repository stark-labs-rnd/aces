import {
  buildMetadata as buildAcesMetadata,
  type BuildMetadataOptions,
  type CfSeoData,
} from "@aces-core/core/metadata";

import acesConfig from "../../../../../aces.config";

export type { CfSeoData };

/** Next.js Metadata from a Contentful SEO entry, with aces.config defaults. */
export const buildMetadata = (
  seo: CfSeoData | null | undefined,
  options: BuildMetadataOptions = {},
) =>
  buildAcesMetadata(seo, {
    defaultLocale: acesConfig.i18n.defaultLocale,
    defaultImage: acesConfig.seo.defaultImage,
    ...options,
  });
