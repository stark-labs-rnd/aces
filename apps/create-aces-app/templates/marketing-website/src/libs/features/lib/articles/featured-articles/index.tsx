import { Locale } from "@aces/i18n";
import { Box, Divider, FlexBox, Text } from "@aces/ui";

import { ArticleCardProps } from "../article-card";

import { fetchFeaturedArticlesData } from "./services";
import {
  FeaturedArticlesCard,
  PrimaryFeaturedArticlesCard,
} from "./featured-articles-cards";
import { FeaturedArticlesSkeleton } from "./skeleton";

interface FeaturedArticlesServerProps {
  title?: string;
  preview: boolean;
  lang: Locale;
}

export const FeaturedArticlesServer = async ({
  title,
  preview,
  lang,
}: FeaturedArticlesServerProps) => {
  let data;

  try {
    data = await fetchFeaturedArticlesData(preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <FeaturedArticlesSkeleton />;
  }

  if (!data) {
    return <FeaturedArticlesSkeleton />;
  }

  if (data.length) {
    return (
      <Box data-slot="featured-articles" className="my-8">
        {title ? (
          <Text.SubtitleSmall
            data-slot="featured-articles-title"
            className="mb-4"
          >
            {title}
          </Text.SubtitleSmall>
        ) : null}
        <Box className="mb-10 grid grid-cols-12 gap-5">
          <Box
            className={
              data.length < 2 ? "col-span-12" : "col-span-12 md:col-span-8"
            }
          >
            {data.slice(0, 1).map((item: ArticleCardProps) => (
              <PrimaryFeaturedArticlesCard
                key={item.slug}
                featuredImage={item.featuredImage}
                title={item.title}
                excerpt={item.excerpt}
                publishDate={item.publishDate}
                bodyCopy={item.bodyCopy}
                slug={item.slug}
                lang={lang}
                preview={preview}
              />
            ))}
          </Box>
          <Box className="col-span-12 md:col-span-4">
            <FlexBox
              className={
                data.length > 3
                  ? "h-full flex-col justify-between gap-5"
                  : "h-auto flex-col justify-between gap-5"
              }
            >
              {data.slice(1, 5).map((item: ArticleCardProps) => (
                <FeaturedArticlesCard
                  key={item.slug}
                  featuredImage={item.featuredImage}
                  title={item.title}
                  publishDate={item.publishDate}
                  bodyCopy={item.bodyCopy}
                  slug={item.slug}
                  lang={lang}
                  preview={preview}
                />
              ))}
            </FlexBox>
          </Box>
        </Box>
        <Divider />
      </Box>
    );
  }

  return null;
};
