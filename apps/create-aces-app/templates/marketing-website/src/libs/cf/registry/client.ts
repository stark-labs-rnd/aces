import type { ComponentType } from "react";

import type { CfFetchById } from "@aces/types";

import {
  CfAccordionsClient,
  CfBannerClient,
  CfCalloutClient,
  CfCodeEmbedClient,
  CfDefaultHeroClient,
  CfFeatureHighlightClient,
  CfFormClient,
  CfGridClient,
  CfHeaderClient,
  CfImageClient,
  CfImageOverlayHeroClient,
  CfListItemClient,
  CfLockupClient,
  CfRichTextSectionClient,
  CfTeamListingClient,
  CfTestimonialsClient,
  CfVideoEmbedClient,
  // aces:client-imports
} from "../index";

/** __typename -> client component (Draft Mode / Live Preview). */
export const cfClientComponents: Record<string, ComponentType<CfFetchById>> = {
  Accordions: CfAccordionsClient,
  Banner: CfBannerClient,
  CodeEmbed: CfCodeEmbedClient,
  Form: CfFormClient,
  Header: CfHeaderClient,
  Image: CfImageClient,
  GridUpdated: CfGridClient,
  Lockup: CfLockupClient,
  RichTextSection: CfRichTextSectionClient,
  VideoEmbed: CfVideoEmbedClient,
  Testimonials: CfTestimonialsClient,
  TeamListing: CfTeamListingClient,
  Callout: CfCalloutClient,
  FeatureHighlight: CfFeatureHighlightClient,
  ListItem: CfListItemClient,
  ImageOverlayHero: CfImageOverlayHeroClient,
  DefaultHero: CfDefaultHeroClient,
  // aces:client-components
};
