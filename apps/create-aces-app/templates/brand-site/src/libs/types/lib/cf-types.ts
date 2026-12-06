import { Document } from "@contentful/rich-text-types";

// Component types (links, images and the entry basics are in content-types.ts)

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

export interface WithMock {
  mock?: boolean;
  mockData?: React.ReactElement;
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
