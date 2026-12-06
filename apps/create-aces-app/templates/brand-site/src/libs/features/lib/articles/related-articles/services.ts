import { gql } from "@aces/contentful";

import { defaultLocale } from "@aces/i18n";
import { cfClient, cfPreviewClient } from "@aces/contentful";

import { ArticleCardFragment } from "../article-card/services";
import { articleFilter } from "../article-listing/services";

export const RelatedArticlesQuery = gql`
  ${ArticleCardFragment}

  query (
    $where: ArticleFilter
    $limit: Int! = 4
    $preview: Boolean!
    $locale: String!
  ) {
    articleCollection(
      where: $where
      limit: $limit
      preview: $preview
      locale: $locale
    ) {
      items {
        ...ArticleCard
      }
    }
  }
`;

/** Articles sharing at least one tag with the current article. */
export const fetchRelatedArticleData = async (
  tags: string[],
  excludeSlug?: string[],
  limit: number = 4,
  preview = false,
  locale: string = defaultLocale,
) => {
  if (!tags.length) return [];
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const pageResponse = await client.query({
      query: RelatedArticlesQuery,
      variables: {
        where: articleFilter(tags, excludeSlug ?? []),
        limit,
        preview,
        locale,
      },
    });
    return pageResponse.data.articleCollection.items;
  } catch (error) {
    console.error("Error fetching page data:", error);
    throw error;
  }
};
