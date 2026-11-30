import type { ComponentType } from "react";

import type { CfFetchById } from "@aces/types";

import {
  CfAccordionsClient,
  CfBannerClient,
  CfCalloutClient,
  CfCodeEmbedClient,
  CfGridClient,
  CfHeaderClient,
  CfImageClient,
  CfHeroClient,
  CfLockupClient,
  CfRichTextSectionClient,
  CfTestimonialsClient,
  CfVideoEmbedClient,
  // aces:client-imports
} from "../index";

/** __typename -> client component (Draft Mode / Live Preview). */
export const cfClientComponents: Record<string, ComponentType<CfFetchById>> = {
  Accordions: CfAccordionsClient,
  Banner: CfBannerClient,
  CodeEmbed: CfCodeEmbedClient,
  Header: CfHeaderClient,
  Image: CfImageClient,
  GridUpdated: CfGridClient,
  Lockup: CfLockupClient,
  RichTextSection: CfRichTextSectionClient,
  VideoEmbed: CfVideoEmbedClient,
  Testimonials: CfTestimonialsClient,
  Callout: CfCalloutClient,
  Hero: CfHeroClient,
  // aces:client-components
};
