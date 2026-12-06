import { createDraftHandler } from "@aces-core/contentful/draft";

import acesConfig from "@aces/config";
import { cfPreviewClient, gql } from "@aces/contentful";

/**
 * Live Preview for any page type in aces.config.ts `pageTypes`:
 * /api/draft/page-type?secret&type=<pageTypes key>&slug&locale
 * Resolves the entry's path from the page type's `route`.
 */
export const GET = createDraftHandler({
  required: ["type", "slug"],
  resolve: async ({ params, locale }) => {
    const pageType = acesConfig.pageTypes[params.get("type")!];
    if (!pageType) return null;
    const slug = params.get("slug")!;

    // GraphQL collection field for a content type id is `<id>Collection`.
    const field = `${pageType.contentType}Collection`;
    const { data } = await cfPreviewClient.query({
      query: gql(`query ($slug: String!, $locale: String!) {
        ${field}(where: { slug: $slug }, limit: 1, preview: true, locale: $locale) {
          items { sys { id } }
        }
      }`),
      variables: { slug, locale },
    });
    if (!data?.[field]?.items?.length) return null;

    return pageType.route.replace(/\[\.{0,3}slug\]/, slug);
  },
});
