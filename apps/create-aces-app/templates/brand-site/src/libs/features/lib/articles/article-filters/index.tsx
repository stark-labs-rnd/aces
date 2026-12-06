"use client";

import acesConfig from "@aces/config";
import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale } from "@aces/hooks";
import { Box, FlexBox, Skeleton, Text } from "@aces/ui";

import { ArticlesSort } from "./sort";
import { TagSelect } from "./tag-select";
import { TagToggle } from "./tag-toggle";
import { ArticleTagWithCount } from "../article-types";

import { ListingDisplay } from "./listing-display";

interface ArticleListingFiltersProps {
  tags: ArticleTagWithCount[];
  total: number;
  lang: Locale;
}

export const ArticleListingFilters = ({
  tags,
  total,
  lang = defaultLocale,
}: ArticleListingFiltersProps) => {
  const { t, loading } = useGetLocale(lang, "common");

  return (
    <Box data-slot="article-filters">
      {acesConfig.features.articles.listingTitle && (
        <Box data-slot="article-filters-title" className="mb-4">
          {loading ? (
            <Skeleton variant="text" width={100} />
          ) : (
            <Text.SubtitleSmall>{t.postType.listingTitle}</Text.SubtitleSmall>
          )}
        </Box>
      )}
      <FlexBox className="w-full flex-col items-start justify-between sm:flex-row md:items-center">
        <Box data-slot="article-filters-tags" className="w-full">
          {acesConfig.features.articles.filters === "select" ? (
            <TagSelect tags={tags} lang={lang} />
          ) : acesConfig.features.articles.filters === "toggle" ? (
            <TagToggle tags={tags} total={total} lang={lang} />
          ) : null}
        </Box>
        <FlexBox
          data-slot="article-filters-controls"
          className="w-full flex-row items-center justify-end md:w-auto"
        >
          {acesConfig.features.articles.sort && (
            <Box className="mt-5 md:mt-0">
              <ArticlesSort lang={lang} />
            </Box>
          )}
          {acesConfig.features.articles.displayTypes && (
            <Box className="hidden md:block">
              <ListingDisplay lang={lang} />
            </Box>
          )}
        </FlexBox>
      </FlexBox>
    </Box>
  );
};
