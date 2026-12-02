"use client";

import { estimateReadTime, formatDate, truncate } from "@aces/utils";
import { useGetLocale } from "@aces/hooks";
import { Box, FlexBox, H6, LinkWrapper, Skeleton, Text } from "@aces/ui";
import { CfImageCover } from "@aces/cf/lib/cf-image/render";
import { pagePath } from "@aces/cf/lib/cf-link/resolve";

import { ArticleCardProps } from "./types";

export const ArticleListCard = ({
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
      className="block w-full"
    >
      <Box
        data-slot="article-card"
        data-variant="list"
        className="grid cursor-pointer grid-cols-12 items-center gap-x-5"
      >
        <Box
          data-slot="article-card-media"
          className="col-span-12 h-[200px] overflow-hidden md:col-span-4 md:h-[180px]"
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
          className="col-span-12 mt-3 flex-col justify-center gap-2 md:col-span-8"
        >
          <Text.Small data-slot="article-card-date" className="text-muted">
            {formatDate(publishDate, lang)}
          </Text.Small>
          <Text data-slot="article-card-title">{title}</Text>
          {/* Shorter excerpt on mobile, picked by CSS (no reflow after load). */}
          <H6
            data-slot="article-card-excerpt"
            component="p"
            className="block md:hidden"
          >
            {truncate(excerpt, 14)}
          </H6>
          <H6
            data-slot="article-card-excerpt"
            component="p"
            className="hidden md:block"
          >
            {truncate(excerpt, 40)}
          </H6>
          {!loading ? (
            <Text.Small data-slot="article-card-read-time">{`${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`}</Text.Small>
          ) : (
            <Skeleton variant="text" width="80px" />
          )}
        </FlexBox>
      </Box>
    </LinkWrapper>
  );
};
