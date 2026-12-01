import { Document } from "@contentful/rich-text-types";

import { PageLinkProps } from "./pages-types";
import { CSSProperties } from "react";

// SYS && Base Component Types

export interface CfSystemId {
  sys: {
    id: string;
  };
}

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

export type CfLocale = {
  locale: string;
  label: string;
};

// Author Component Selection Types

export type CfAlignment = "Left" | "Center" | "Right";

export type CfMediaAlignment = "Left" | "Right";

export type CfVerticalAlignment = "Top" | "Center" | "Bottom";

export type CfMediaSize = "Default" | "Wide" | "Narrow";

export type CfContainerWidth = "Default" | "Narrow";

export type CfHeaderType = "H1" | "H2" | "H3" | "H4" | "H5" | "H6";

export type CfSpacing = "none" | "sm" | "md" | "lg";

export type CfLinkTarget = "_self" | "_blank";

export type CfBorderSelector = "None" | "Top" | "Bottom" | "Top & Bottom";

export type CfGridItemsStyleTypes = "No Style" | "Borders" | "Cards";

export type CfColorPicker = {
  id: string;
  name: string;
  value: string;
};

export enum CfColorPickerPalette {
  Primary = "Primary",
  Secondary = "Secondary",
}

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
