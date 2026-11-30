import { createDraftHandler } from "@aces-core/contentful/draft";

import { cfPreviewClient, gql } from "@aces/contentful";
import { EnableArticles } from "@aces/features";
import { RouteDirectory, SpecialtyPages } from "@aces/types";

const PageQuery = gql`
  query ($slug: String!, $locale: String!) {
    pageCollection(
      where: { slug: $slug }
      limit: 1
      preview: true
      locale: $locale
    ) {
      items {
        slug
        specialtyPage
        parentPage {
          slug
        }
      }
    }
  }
`;

/** Live Preview for Page entries: /api/draft/pages?secret&slug&locale */
export const GET = createDraftHandler({
  required: ["slug"],
  resolve: async ({ params, locale }) => {
    const slug = params.get("slug")!;
    const { data } = await cfPreviewClient.query({
      query: PageQuery,
      variables: { slug, locale },
    });
    const page = data?.pageCollection?.items?.[0];
    if (!page) return null;

    if (page.specialtyPage === SpecialtyPages.Homepage)
      return RouteDirectory.Homepage;
    if (page.specialtyPage === SpecialtyPages.Articles && EnableArticles)
      return RouteDirectory.Articles;
    if (page.parentPage?.slug) return `/${page.parentPage.slug}/${slug}`;
    return `/${slug}`;
  },
});
