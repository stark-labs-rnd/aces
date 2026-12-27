import acesConfig from "@aces/config";
import type { CfLinkProps, PageLinkProps } from "@aces/types";
import { withQuery } from "@aces-core/core/utils";

export interface ResolvedLink {
  href: string;
  target?: "_blank";
  rel?: string;
  external: boolean;
}

/** GraphQL __typename -> route, for each page type in aces.config.ts. */
const pageTypeRoutes = new Map(
  Object.values(acesConfig.pageTypes).map((pt) => [
    pt.contentType.charAt(0).toUpperCase() + pt.contentType.slice(1),
    pt.route,
  ]),
);

/** Path of a page type entry, from its route in aces.config.ts ("/" if unknown). */
export const pagePath = (page: PageLinkProps): string => {
  const route = pageTypeRoutes.get(page.__typename);
  return route && page.slug ? route.replace(/\[\.{0,3}slug\]/, page.slug) : "/";
};

/** Turn an Internal or External Link entry into an href (+ target/rel). */
export const resolveLink = (link?: CfLinkProps | null): ResolvedLink => {
  if (link?.__typename === "ExternalLink" && link.url) {
    const newTab = link.openInNewTab !== false && /^https?:/.test(link.url);
    return {
      href: withQuery(link.url, link.query),
      external: true,
      ...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}),
    };
  }
  if (link?.__typename === "InternalLink" && link.page) {
    return {
      href: withQuery(`${pagePath(link.page)}${link.anchor ? `#${link.anchor}` : ""}`, link.query),
      external: false,
    };
  }
  return { href: "#", external: false };
};
