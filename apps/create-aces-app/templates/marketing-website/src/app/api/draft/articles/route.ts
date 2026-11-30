import { createDraftHandler } from "@aces-core/contentful/draft";

import { cfPreviewClient, gql } from "@aces/contentful";
import { RouteDirectory } from "@aces/types";

const ArticleQuery = gql`
  query ($slug: String!, $locale: String!) {
    articleCollection(
      where: { slug: $slug }
      limit: 1
      preview: true
      locale: $locale
    ) {
      items {
        slug
      }
    }
  }
`;

/** Live Preview for Article entries: /api/draft/articles?secret&slug&locale */
export const GET = createDraftHandler({
  required: ["slug"],
  resolve: async ({ params, locale }) => {
    const slug = params.get("slug")!;
    const { data } = await cfPreviewClient.query({
      query: ArticleQuery,
      variables: { slug, locale },
    });
    return data?.articleCollection?.items?.[0]
      ? `${RouteDirectory.Articles}/${slug}`
      : null;
  },
});
