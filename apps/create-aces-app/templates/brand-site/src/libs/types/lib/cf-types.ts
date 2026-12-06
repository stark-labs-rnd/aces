import { Document } from "@contentful/rich-text-types";

import { PageLinkProps } from "./pages-types";
import { CSSProperties } from "react";

// SYS && Base Component Types

export type CfTypeName = {
  __typename: string;
};

export interface CfFetchById {
  id: string;
  preview: boolean;
  lang: string;
}

/**
 * How a cf component's entry point (its index.tsx) renders:
 *  - server: fetch on the server, render HTML (live site; the default)
 *  - client: fetch in the browser with Live Preview updates (Draft Mode)
 *  - ui: render data you already have, no fetch
 *  - skeleton: the loading placeholder
 */
export type CfRenderMode = "server" | "client" | "ui" | "skeleton";

/**
 * Props of a cf component entry point: `render` picks the strategy and the
 * rest of the props follow it (an id to fetch, or the data itself for ui).
 */
export type CfRenderProps<Server, Client, UI> =
  | ({ render?: "server" } & Server)
  | ({ render: "client" } & Client)
  | ({ render: "ui" } & UI)
  | { render: "skeleton" };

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

export interface WithMock {
  mock?: boolean;
  mockData?: React.ReactElement;
}

export interface Nested {
  nested?: boolean;
}

export interface SmallPadding {
  smallPadding?: boolean;
}

// Author Component Selection Types

export type CfAlignment = "Left" | "Center" | "Right";

export type CfMediaAlignment = "Left" | "Right";

export type CfVerticalAlignment = "Top" | "Center" | "Bottom";

export type CfMediaSize = "Default" | "Wide" | "Narrow";

export type CfContainerWidth = "Default" | "Narrow";

export type CfHeaderType = "H1" | "H2" | "H3" | "H4" | "H5" | "H6";

export type CfBorderSelector = "None" | "Top" | "Bottom" | "Top & Bottom";

export type CfGridItemsStyleTypes = "No Style" | "Borders" | "Cards";

export type CfComponentSpacing = "xs" | "sm" | "md" | "lg" | "xl";

// Reusable CF Types

export type CfRichText = {
  json: Document;
};

/** 🔗 Internal Link: a page, article or PDF on this site. */
export interface CfInternalLink {
  __typename: "InternalLink";
  internalTitle?: string;
  page?: PageLinkProps;
  anchor?: string;
}

/** 🔗 External Link: another site, mailto: or tel:. */
export interface CfExternalLink {
  __typename: "ExternalLink";
  internalTitle?: string;
  url: string;
  openInNewTab?: boolean;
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
