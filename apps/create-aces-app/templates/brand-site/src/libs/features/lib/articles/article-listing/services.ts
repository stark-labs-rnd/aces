import { gql } from "@aces/contentful";

import { defaultLocale, Locale } from "@aces/i18n";
import { cfClient, cfPreviewClient } from "@aces/contentful";

import { OrderTypes, ArticleListingConfig } from "../config";
import { ArticleCardFragment } from "../article-card/services";

const ArticlesQuery = gql`
  ${ArticleCardFragment}

  query (
    $where: ArticleFilter
    $limit: Int!
    $offset: Int!
    $order: [ArticleOrder]!
    $preview: Boolean!
    $locale: String!
  ) {
    articleCollection(
      where: $where
      limit: $limit
      skip: $offset
      order: $order
      preview: $preview
      locale: $locale
    ) {
      items {
        ...ArticleCard
      }
      total
    }
  }
`;

/** Article filter: optional tag ids (any match) and slugs to leave out. */
export const articleFilter = (
  tags: string[] | null,
  excludeSlug: string[] = [],
) => ({
  ...(excludeSlug.length ? { slug_not_in: excludeSlug } : {}),
  ...(tags?.length
    ? { contentfulMetadata: { tags: { id_contains_some: tags } } }
    : {}),
});

export async function fetchArticles(
  tags: string[] | null,
  limit: number,
  offset: number,
  order: OrderTypes = ArticleListingConfig.DefaultOrder,
  excludeSlug: string[] = [],
  preview = false,
  locale: Locale = defaultLocale,
) {
  const client = preview ? cfPreviewClient : cfClient;

  if (!Object.values(OrderTypes).includes(order)) {
    order = ArticleListingConfig.DefaultOrder;
  }

  try {
    const response = await client.query({
      query: ArticlesQuery,
      variables: {
        where: articleFilter(tags, excludeSlug),
        limit,
        offset,
        order,
        preview,
        locale,
      },
    });

    const { items, total } = response.data.articleCollection;

    return { items, total };
  } catch (error) {
    console.error("Error fetching articles:", error);
    throw error;
  }
}

export async function fetchAllArticlesTotal(
  excludedSlugs = [],
  preview = false,
  locale: Locale = defaultLocale,
) {
  const client = preview ? cfPreviewClient : cfClient;

  try {
    const response = await client.query({
      query: gql`
        query (
          $excludedSlugs: [String]!
          $preview: Boolean!
          $locale: String!
        ) {
          articleCollection(
            where: { slug_not_in: $excludedSlugs }
            preview: $preview
            locale: $locale
          ) {
            total
          }
        }
      `,
      variables: {
        excludedSlugs,
        preview,
        locale,
      },
    });

    const data = response.data.articleCollection.total;

    return data;
  } catch (error) {
    console.error("Error fetching articles:", error);
    throw error;
  }
}
