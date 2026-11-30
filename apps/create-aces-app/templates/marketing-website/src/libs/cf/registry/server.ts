import type { ComponentType } from "react";

import type { CfFetchById } from "@aces/types";

import {
  CfAccordionsServer,
  CfBannerServer,
  CfCalloutServer,
  CfCodeEmbedServer,
  CfGridServer,
  CfHeaderServer,
  CfHeroServer,
  CfImageServer,
  CfLockupServer,
  CfRichTextSectionServer,
  CfTestimonialsServer,
  CfVideoEmbedServer,
  // aces:server-imports
} from "../index";

/** __typename -> server component (live site). */
export const cfServerComponents: Record<string, ComponentType<CfFetchById>> = {
  Accordions: CfAccordionsServer,
  Banner: CfBannerServer,
  CodeEmbed: CfCodeEmbedServer,
  Header: CfHeaderServer,
  Image: CfImageServer,
  GridUpdated: CfGridServer,
  Lockup: CfLockupServer,
  RichTextSection: CfRichTextSectionServer,
  VideoEmbed: CfVideoEmbedServer,
  Testimonials: CfTestimonialsServer,
  Callout: CfCalloutServer,
  Hero: CfHeroServer,
  // aces:server-components
};
