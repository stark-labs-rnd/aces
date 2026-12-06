import { Locale } from "@aces/i18n";
import { Box, Divider, Text } from "@aces/ui";

import { ArticleCard, ArticleCardProps } from "../article-card";

import { fetchRelatedArticleData } from "./services";
import { RelatedArticlesSkeleton } from "./skeleton";

interface RelatedArticlesServerProps {
  title?: string;
  /** Tag ids of the current article. */
  tags: string[];
  excludeSlug?: string[];
  limit: number;
  preview: boolean;
  lang: Locale;
}

export const RelatedArticlesServer = async ({
  title,
  tags,
  excludeSlug,
  limit,
  preview,
  lang,
}: RelatedArticlesServerProps) => {
  let data;

  try {
    data = await fetchRelatedArticleData(
      tags,
      excludeSlug,
      limit,
      preview,
      lang,
    );
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <RelatedArticlesSkeleton />;
  }

  if (!data) {
    return <RelatedArticlesSkeleton />;
  }

  if (data.length) {
    return (
      <Box data-slot="related-articles">
        <Divider className="my-10" />
        {title ? (
          <Text.SubtitleSmall
            data-slot="related-articles-title"
            className="mb-5"
          >
            {title}
          </Text.SubtitleSmall>
        ) : null}
        <Box
          data-slot="related-articles-items"
          className="grid grid-cols-12 gap-x-5 gap-y-7"
        >
          {data.map((item: ArticleCardProps) => (
            <Box
              key={item.slug}
              className="col-span-12 flex sm:col-span-6 lg:col-span-3"
            >
              <ArticleCard
                featuredImage={item.featuredImage}
                title={item.title}
                excerpt={item.excerpt}
                publishDate={item.publishDate}
                bodyCopy={item.bodyCopy}
                slug={item.slug}
                lang={lang}
                preview={preview}
              />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  return null;
};
