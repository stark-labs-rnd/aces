import acesConfig from "@aces/config";
import {
  type CfLinkProps,
  type PageLinkProps,
  RouteDirectory,
  SpecialtyPages,
} from "@aces/types";

export interface ResolvedLink {
  href: string;
  target?: "_blank";
  rel?: string;
  external: boolean;
}

/** __typename -> route for page types added with `aces page add`. */
const pageTypeRoutes = new Map(
  Object.values(acesConfig.pageTypes)
    .filter((pt) => pt.contentType !== "page" && pt.contentType !== "article")
    .map((pt) => [pt.contentType.charAt(0).toUpperCase() + pt.contentType.slice(1), pt.route]),
);

/** Path for a Page / Article / PDF Document / configured page type entry. */
export const pagePath = (page: PageLinkProps): string => {
  const route = page.__typename ? pageTypeRoutes.get(page.__typename) : undefined;
  if (route && page.slug) return route.replace(/\[\.{0,3}slug\]/, page.slug);

  switch (page.__typename) {
    case "Article":
      return `${RouteDirectory.Articles}/${page.slug}`;
    case "PdfDocument":
      return `${RouteDirectory.PDF}/${page.slug}`;
    default:
      if (page.specialtyPage === SpecialtyPages.Homepage)
        return RouteDirectory.Homepage;
      if (page.specialtyPage === SpecialtyPages.Articles)
        return RouteDirectory.Articles;
      return `/${page.parentPage ? `${page.parentPage.slug}/` : ""}${page.slug}`;
  }
};

/** Turn an Internal or External Link entry into an href (+ target/rel). */
export const resolveLink = (link?: CfLinkProps | null): ResolvedLink => {
  if (link?.__typename === "ExternalLink" && link.url) {
    const newTab = link.openInNewTab !== false && /^https?:/.test(link.url);
    return {
      href: link.url,
      external: true,
      ...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}),
    };
  }
  if (link?.__typename === "InternalLink" && link.page) {
    return {
      href: `${pagePath(link.page)}${link.anchor ? `#${link.anchor}` : ""}`,
      external: false,
    };
  }
  return { href: "#", external: false };
};
