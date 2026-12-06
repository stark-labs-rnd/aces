"use client";

import { useGetLocale } from "@aces/hooks";
import { defaultLocale, Locale } from "@aces/i18n";
import { Box, Button, FlexBox, LinearProgress, Skeleton, Text } from "@aces/ui";

interface LoadMoreProps {
  handleLoadMore: () => void;
  currentNumber: number;
  total: number;
  title?: string;
  showProgression?: boolean;
  lang: Locale;
}

/** "You viewed x of y" + load more button. Hooks: load-more, load-more-progress. */
export const LoadMore = ({
  handleLoadMore,
  currentNumber = 0,
  total,
  title,
  showProgression = true,
  lang = defaultLocale,
}: LoadMoreProps) => {
  const { t, loading } = useGetLocale(lang, "common");
  const value = (currentNumber / total) * 100;

  return (
    <FlexBox data-slot="load-more" className="my-12 flex-col items-center">
      {showProgression && (
        <Box data-slot="load-more-progress">
          {loading ? (
            <Skeleton variant="text" width={120} />
          ) : (
            <Text>
              {`${t.pagination.youViewed} ${currentNumber} ${t.pagination.of} ${total} ${t.pagination.posts}`}
            </Text>
          )}
          <LinearProgress
            tone="success"
            value={value}
            maxWidth={250}
            className="my-5"
          />
        </Box>
      )}
      <Button
        onClick={handleLoadMore}
        variant="outline"
        disabled={value === 100}
      >
        {loading ? (
          <Skeleton variant="text" width={60} />
        ) : title ? (
          title
        ) : (
          t.pagination.loadMore
        )}
      </Button>
    </FlexBox>
  );
};
