import type { CSSProperties } from "react";

/**
 * Content data types every ACES project uses: the entry basics, links and
 * images, as the GraphQL queries return them. Component-only types live in
 * cf-types.ts.
 */

export type CfTypeName = {
  __typename: string;
};

export interface CfFetchById {
  id: string;
  preview: boolean;
  lang: string;
}

export interface CfBaseComponent extends CfTypeName {
  id: string;
  internalTitle: string;
  lang: string;
  preview: boolean;
  sys?: {
    id: string;
  };
  /** Optimization: the entry's experiences, when its query selects them (nested Button / Hyperlink). */
  ntExperiencesCollection?: { items: unknown[] } | null;
}

export interface Nested {
  nested?: boolean;
}

/** The entry an Internal Link points at: a page type entry (or a PDF Document). */
export interface PageLinkProps {
  slug: string;
  specialtyPage?: string;
  parentPage?: {
    slug: string;
    specialtyPage?: string;
  };
  __typename: string;
}

/** 🔗 Internal Link: an entry on this site (a page type entry). */
export interface CfInternalLink {
  __typename: "InternalLink";
  internalTitle?: string;
  page?: PageLinkProps;
  anchor?: string;
  /** Query string without the leading ?, e.g. "test=abc&ref=email"; added before the #anchor. */
  query?: string | null;
}

/** 🔗 External Link: another site, mailto: or tel:. */
export interface CfExternalLink {
  __typename: "ExternalLink";
  internalTitle?: string;
  url: string;
  openInNewTab?: boolean;
  /** Query string without the leading ?; joined to the URL's own query with &. */
  query?: string | null;
}

export type CfLinkProps = CfInternalLink | CfExternalLink;

export const isCfLink = (value: unknown): value is CfLinkProps =>
  !!value &&
  typeof value === "object" &&
  ["InternalLink", "ExternalLink"].includes(
    (value as { __typename?: string }).__typename ?? "",
  );

export interface CfImageProps extends CfBaseComponent, Nested {
  image: {
    url: string;
    width: number;
    height: number;
  };
  maxWidth?: number;
  maxHeight?: number;
  altText?: string;
  /** Display option: show at the asset's own size (not a CMS field). */
  nativeImageSize?: boolean;
  responsive?: boolean;
  style?: CSSProperties;
}
