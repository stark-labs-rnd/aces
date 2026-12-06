"use client";

import { useArticlesState } from "@aces/store";
import { Box } from "@aces/ui";

import {
  ArticleCardSkeleton,
  ArticleListCardSkeleton,
} from "../article-card/skeleton";
import { ARTICLE_LISTING_COL, ARTICLE_LISTING_GRID } from "./layout";

export const ArticleListingSkeleton = ({ limit }: { limit: number }) => {
  const { articleListingDisplay } = useArticlesState();

  return (
    <Box
      data-slot="article-listing-skeleton"
      data-variant={articleListingDisplay}
      className={ARTICLE_LISTING_GRID}
    >
      {[...Array(limit)].map((_, index) => (
        <Box key={index} className={ARTICLE_LISTING_COL[articleListingDisplay]}>
          {articleListingDisplay === "grid" ? (
            <ArticleCardSkeleton />
          ) : (
            <ArticleListCardSkeleton />
          )}
        </Box>
      ))}
    </Box>
  );
};
