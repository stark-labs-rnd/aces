import type { ComponentType } from "react";

import type { CfAlignment, CfFetchById } from "@aces/types";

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

/** Props every registered component accepts (extras are optional). */
export type CfRegistryProps = CfFetchById & {
  nested?: boolean;
  alignment?: CfAlignment;
};

type Registry = Record<string, ComponentType<CfRegistryProps>>;
let registry: Registry | undefined;

/**
 * __typename -> server component (live site).
 * Built on first call: cf components and the rich text renderer import
 * each other, so the map can't be read while modules are still loading.
 */
export const cfServerComponents = (): Registry =>
  (registry ??= {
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
  });
