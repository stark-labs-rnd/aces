import { Locale } from "@aces/i18n";

export interface CatchAllPageProps {
  lang: Locale;
  slug: string[];
}

export interface PageProps {
  lang: Locale;
  slug: string;
}

/**
 * Built-in Specialty Page values. Page types with a listing add their own
 * (aces.config.ts pageTypes[].specialtyPage).
 */
export enum SpecialtyPages {
  Homepage = "Homepage",
  Articles = "Articles Listing",
}

export enum RouteDirectory {
  Homepage = "/",
  Articles = "/articles",
  Search = "/search",
  PDF = "/api/pdf",
}

export type PageLinkTypes = "Page" | "Article" | "PdfDocument";

export interface PageLinkProps {
  slug: string;
  specialtyPage?: string;
  parentPage?: {
    slug: string;
    specialtyPage?: string;
  };
  __typename: PageLinkTypes;
}
