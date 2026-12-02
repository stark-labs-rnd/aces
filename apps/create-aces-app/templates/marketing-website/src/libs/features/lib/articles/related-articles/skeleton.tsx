import { Box } from "@aces/ui";

import { ArticleCardSkeleton } from "../article-card/skeleton";

export const RelatedArticlesSkeleton = () => {
  return (
    <Box
      data-slot="related-articles-skeleton"
      className="grid grid-cols-12 gap-y-8 md:gap-x-12"
    >
      {[0, 1, 2, 3].map((index) => (
        <Box key={index} className="col-span-12 sm:col-span-4 md:col-span-3">
          <ArticleCardSkeleton />
        </Box>
      ))}
    </Box>
  );
};
