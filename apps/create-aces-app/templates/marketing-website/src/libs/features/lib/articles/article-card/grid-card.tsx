"use client";

import { estimateReadTime, formatDate, truncate } from "@aces/utils";
import { useGetLocale } from "@aces/hooks";
import { Box, FlexBox, H6, LinkWrapper, Skeleton, Text } from "@aces/ui";
import { CfImageCover } from "@aces/cf/lib/cf-image/render";
import { pagePath } from "@aces/cf/lib/cf-link/resolve";

import { ArticleCardProps } from "./types";

export const ArticleCard = ({
  featuredImage,
  title,
  excerpt,
  bodyCopy,
  publishDate,
  slug,
  lang,
  preview,
}: ArticleCardProps) => {
  const { t, loading } = useGetLocale(lang, "common");

  const readTime = estimateReadTime(bodyCopy.json);

  return (
    <LinkWrapper
      href={pagePath({ __typename: "Article", slug })}
      className="flex w-full"
    >
      <FlexBox
        data-slot="article-card"
        data-variant="grid"
        className="w-full cursor-pointer flex-col"
      >
        <Box
          data-slot="article-card-media"
          className="h-[200px] overflow-hidden"
        >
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
          data-slot="article-card-content"
          className="mt-3 flex-col gap-2"
        >
          <Text.Small data-slot="article-card-date" className="text-muted">
            {formatDate(publishDate, lang)}
          </Text.Small>
          <Text data-slot="article-card-title">{title}</Text>
          <H6 data-slot="article-card-excerpt" component="p">
            {truncate(excerpt, 14)}
          </H6>
          {!loading ? (
            <Text.Small data-slot="article-card-read-time">{`${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`}</Text.Small>
          ) : (
            <Skeleton variant="text" width="80px" />
          )}
        </FlexBox>
      </FlexBox>
    </LinkWrapper>
  );
};
