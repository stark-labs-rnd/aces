/**
 * Component registry: which Contentful content types render as page
 * sections. One entry per component; `aces component add` maintains the
 * three registry files (this one, server.ts, client.ts).
 *
 * typename    GraphQL __typename (PascalCase of the content type id)
 * contentType Contentful content type id
 * dir         folder under src/libs/cf/lib
 * slot        where editors can place it: pageBody or pageHero
 */
export type CfSlot = "pageBody" | "pageHero";

export interface CfComponentMeta {
  typename: string;
  contentType: string;
  dir: string;
  slot: CfSlot;
}

export const cfComponents: CfComponentMeta[] = [
  {
    typename: "Accordions",
    contentType: "accordions",
    dir: "cf-accordions",
    slot: "pageBody",
  },
  {
    typename: "Banner",
    contentType: "banner",
    dir: "cf-banner",
    slot: "pageBody",
  },
  {
    typename: "CodeEmbed",
    contentType: "codeEmbed",
    dir: "cf-code-embed",
    slot: "pageBody",
  },
  { typename: "Form", contentType: "form", dir: "cf-form", slot: "pageBody" },
  {
    typename: "Header",
    contentType: "header",
    dir: "cf-header",
    slot: "pageBody",
  },
  {
    typename: "Image",
    contentType: "image",
    dir: "cf-image",
    slot: "pageBody",
  },
  {
    typename: "GridUpdated",
    contentType: "gridUpdated",
    dir: "cf-grid",
    slot: "pageBody",
  },
  {
    typename: "Lockup",
    contentType: "lockup",
    dir: "cf-lockup",
    slot: "pageBody",
  },
  {
    typename: "RichTextSection",
    contentType: "richTextSection",
    dir: "cf-rich-text-section",
    slot: "pageBody",
  },
  {
    typename: "VideoEmbed",
    contentType: "videoEmbed",
    dir: "cf-video-embed",
    slot: "pageBody",
  },
  {
    typename: "Testimonials",
    contentType: "testimonials",
    dir: "cf-testimonials",
    slot: "pageBody",
  },
  {
    typename: "TeamListing",
    contentType: "team-listing",
    dir: "cf-team-listing",
    slot: "pageBody",
  },
  {
    typename: "Callout",
    contentType: "callout",
    dir: "cf-callout",
    slot: "pageBody",
  },
  {
    typename: "FeatureHighlight",
    contentType: "feature-highlight",
    dir: "cf-feature-highlight",
    slot: "pageBody",
  },
  {
    typename: "ListItem",
    contentType: "list-item",
    dir: "cf-list-item",
    slot: "pageBody",
  },
  {
    typename: "ImageOverlayHero",
    contentType: "imageOverlayHero",
    dir: "cf-image-overlay-hero",
    slot: "pageHero",
  },
  {
    typename: "DefaultHero",
    contentType: "default-hero",
    dir: "cf-default-hero",
    slot: "pageHero",
  },
  // aces:components
];
