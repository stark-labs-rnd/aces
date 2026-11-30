import type { ComponentType } from "react";

import type { CfAlignment, CfFetchById } from "@aces/types";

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

/** Props every registered component accepts (extras are optional). */
export type CfClientRegistryProps = CfFetchById & {
  nested?: boolean;
  alignment?: CfAlignment;
};

type Registry = Record<string, ComponentType<CfClientRegistryProps>>;
let registry: Registry | undefined;

/**
 * __typename -> client component (Draft Mode / Live Preview).
 * Built on first call: cf components and the rich text renderer import
 * each other, so the map can't be read while modules are still loading.
 */
export const cfClientComponents = (): Registry =>
  (registry ??= {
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
  });
