import type { PageLinkTypes } from "@aces/types";
import { pagePath } from "@aces/cf/lib/cf-link/resolve";

import { SearchResultsProps } from "./types";

/**
 * Href for a search result: the same resolver as Internal Links, so Pages
 * (parent / specialty paths), Articles and page types with their own
 * route (`aces page add`) all link where they render.
 */
export const searchResultPath = ({
  slug,
  __typename,
  parentPage,
  specialtyPage,
}: Pick<
  SearchResultsProps,
  "slug" | "__typename" | "parentPage" | "specialtyPage"
>): string =>
  pagePath({
    slug,
    // Configured page types carry their own __typename (e.g. "CaseStudy").
    __typename: __typename as PageLinkTypes,
    parentPage: parentPage ?? undefined,
    specialtyPage: specialtyPage ?? undefined,
  });
