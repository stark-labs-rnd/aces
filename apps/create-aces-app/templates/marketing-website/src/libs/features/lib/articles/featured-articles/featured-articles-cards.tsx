"use client";

import { Locale } from "@aces/i18n";
import { CfImageProps, CfRichText } from "@aces/types";
import { estimateReadTime, formatDate, truncate } from "@aces/utils";
import { useGetLocale } from "@aces/hooks";
import {
  Box,
  FlexBox,
  H4,
  H6,
  Icon,
  InlineBox,
  LinkWrapper,
  Skeleton,
  Text,
} from "@aces/ui";
import { CfImageCover, CfImageFill } from "@aces/cf/lib/cf-image/render";
import { pagePath } from "@aces/cf/lib/cf-link/resolve";

export interface FeaturedArticlesCardProps {
  featuredImage: CfImageProps;
  publishDate: string;
  title: string;
  slug: string;
  excerpt?: string;
  bodyCopy: CfRichText;
  lang: Locale;
  preview: boolean;
}

/** Large card: image fills the card, content in a panel over it. */
export const PrimaryFeaturedArticlesCard = ({
  featuredImage,
  title,
  excerpt,
  bodyCopy,
  publishDate,
  slug,
  lang,
  preview,
}: FeaturedArticlesCardProps) => {
  const { t, loading } = useGetLocale(lang, "common");

  const readTime = estimateReadTime(bodyCopy.json);

  return (
    <LinkWrapper
      href={pagePath({ __typename: "Article", slug })}
      className="block h-full"
    >
      <FlexBox
        data-slot="featured-article"
        data-variant="primary"
        className="relative h-full w-full cursor-pointer flex-col"
      >
        <Box
          data-slot="featured-article-media"
          className="absolute inset-0 overflow-hidden"
        >
          <CfImageFill
            internalTitle={featuredImage.internalTitle}
            image={featuredImage.image}
            __typename={featuredImage.__typename}
            id={featuredImage?.sys?.id || ""}
            lang={lang}
            preview={preview}
          />
        </Box>
        <FlexBox className="relative z-[2] min-h-full p-5 sm:p-8">
          <FlexBox
            data-slot="featured-article-content"
            data-surface="page"
            className="max-w-[450px] flex-col gap-4 p-5 sm:p-8"
          >
            <Text.Small
              data-slot="featured-article-date"
              className="text-muted"
            >
              {formatDate(publishDate, lang)} .{"  "}
              {!loading ? (
                `${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`
              ) : (
                <Skeleton
                  height={4}
                  width="60px"
                  variant="text"
                  component="span"
                  className="inline-block"
                />
              )}
            </Text.Small>
            <H4 data-slot="featured-article-title">{title}</H4>
            {excerpt && (
              <Text
                data-slot="featured-article-excerpt"
                className="leading-[1.6]"
              >
                {truncate(excerpt, 50)}
              </Text>
            )}
            <FlexBox className="mt-2 justify-end">
              <InlineBox
                data-slot="featured-article-arrow"
                aria-hidden="true"
                className="inline-flex items-center justify-center p-[26px]"
              >
                <Icon icon="ArrowTopRight" size={24} />
              </InlineBox>
            </FlexBox>
          </FlexBox>
        </FlexBox>
      </FlexBox>
    </LinkWrapper>
  );
};

/** Small card: image left, text right. */
export const FeaturedArticlesCard = ({
  featuredImage,
  title,
  bodyCopy,
  publishDate,
  slug,
  lang,
  preview,
}: FeaturedArticlesCardProps) => {
  const { t, loading } = useGetLocale(lang, "common");

  const readTime = estimateReadTime(bodyCopy.json);

  return (
    <LinkWrapper
      href={pagePath({ __typename: "Article", slug })}
      className="flex flex-1"
    >
      <Box
        data-slot="featured-article"
        data-variant="secondary"
        className="grid flex-1 cursor-pointer grid-cols-2 gap-4"
      >
        <Box data-slot="featured-article-media" className="overflow-hidden">
          <CfImageCover
            internalTitle={featuredImage.internalTitle}
            image={featuredImage.image}
            coverWidth="100%"
            coverHeight="100%"
            nested={true}
            __typename={featuredImage.__typename}
            id={featuredImage?.sys?.id || ""}
            lang={lang}
            preview={preview}
          />
        </Box>
        <FlexBox
          data-slot="featured-article-content"
          className="h-full flex-col justify-center gap-3 py-1"
        >
          <Text.Small data-slot="featured-article-date" className="text-muted">
            {formatDate(publishDate, lang)}
          </Text.Small>
          <H6 data-slot="featured-article-title">{truncate(title, 8)}</H6>
          {!loading ? (
            <Text.Small data-slot="featured-article-read-time">{`${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`}</Text.Small>
          ) : (
            <Skeleton variant="text" width="80px" />
          )}
        </FlexBox>
      </Box>
    </LinkWrapper>
  );
};
