import type { ComponentType } from "react";

import type { CfFetchById } from "@aces/types";

import {
  CfAccordionsServer,
  CfBannerServer,
  CfCalloutServer,
  CfCodeEmbedServer,
  CfDefaultHeroServer,
  CfFeatureHighlightServer,
  CfFormServer,
  CfGridServer,
  CfHeaderServer,
  CfImageOverlayHeroServer,
  CfImageServer,
  CfListItemServer,
  CfLockupServer,
  CfRichTextSectionServer,
  CfTeamListingServer,
  CfTestimonialsServer,
  CfVideoEmbedServer,
  // aces:server-imports
} from "../index";

/** __typename -> server component (live site). */
export const cfServerComponents: Record<string, ComponentType<CfFetchById>> = {
  Accordions: CfAccordionsServer,
  Banner: CfBannerServer,
  CodeEmbed: CfCodeEmbedServer,
  Form: CfFormServer,
  Header: CfHeaderServer,
  Image: CfImageServer,
  GridUpdated: CfGridServer,
  Lockup: CfLockupServer,
  RichTextSection: CfRichTextSectionServer,
  VideoEmbed: CfVideoEmbedServer,
  Testimonials: CfTestimonialsServer,
  TeamListing: CfTeamListingServer,
  Callout: CfCalloutServer,
  FeatureHighlight: CfFeatureHighlightServer,
  ListItem: CfListItemServer,
  ImageOverlayHero: CfImageOverlayHeroServer,
  DefaultHero: CfDefaultHeroServer,
  // aces:server-components
};
