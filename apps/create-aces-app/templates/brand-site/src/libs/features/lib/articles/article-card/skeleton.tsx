import { Box, FlexBox, Skeleton } from "@aces/ui";

export const ArticleCardSkeleton = () => {
  return (
    <FlexBox
      data-slot="article-card-skeleton"
      data-variant="grid"
      className="my-5 h-full flex-col overflow-hidden"
    >
      <Skeleton variant="rectangular" height={200} />
      <Box className="px-4 py-6">
        <Skeleton variant="text" width="80%" />
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </Box>
    </FlexBox>
  );
};

export const ArticleListCardSkeleton = () => {
  return (
    <Box
      data-slot="article-card-skeleton"
      data-variant="list"
      className="my-5 h-full overflow-hidden"
    >
      <Box className="grid grid-cols-12 items-center gap-x-5">
        <Box className="col-span-12 md:col-span-4">
          <Skeleton variant="rectangular" className="h-[200px] md:h-[180px]" />
        </Box>
        <Box className="col-span-12 px-4 py-6 md:col-span-8">
          <Skeleton variant="text" width="80%" />
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </Box>
      </Box>
    </Box>
  );
};
