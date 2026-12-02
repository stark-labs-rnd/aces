import { defaultLocale } from "@aces/i18n";

import { cfClient, cfPreviewClient } from "../client";
import { ArticleTagsQuery } from "../queries/tags-queries";

export interface ArticleTagCount {
  id: string;
  name: string;
  total: number;
}

type ArticleTagsData = {
  articleCollection: {
    items: {
      slug: string;
      contentfulMetadata?: { tags?: { id: string; name: string }[] };
    }[];
  };
};

/**
 * Tags used by articles, with how many articles carry each one. Articles in
 * `excludedSlugs` (e.g. featured, shown separately) are not counted.
 */
export const fetchArticleTags = async (
  excludedSlugs: string[] = [],
  preview = false,
  locale = defaultLocale,
): Promise<ArticleTagCount[]> => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const { data } = await client.query<ArticleTagsData>({
      query: ArticleTagsQuery,
      variables: { preview, locale },
    });

    const excluded = new Set(excludedSlugs);
    const tags = new Map<string, ArticleTagCount>();
    for (const article of data?.articleCollection?.items ?? []) {
      if (!article || excluded.has(article.slug)) continue;
      for (const tag of article.contentfulMetadata?.tags ?? []) {
        const entry = tags.get(tag.id) ?? { ...tag, total: 0 };
        entry.total += 1;
        tags.set(tag.id, entry);
      }
    }

    return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Error fetching article tags:", error);
    throw error;
  }
};
