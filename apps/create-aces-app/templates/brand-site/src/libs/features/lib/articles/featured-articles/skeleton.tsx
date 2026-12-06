import { Box, Divider, FlexBox, Skeleton } from "@aces/ui";

export const FeaturedArticlesSkeleton = () => {
  return (
    <Box data-slot="featured-articles-skeleton" className="my-8">
      <Skeleton variant="text" width={"240px"} className="mb-4" />
      <Box className="mb-10 grid grid-cols-12 gap-x-4 gap-y-7">
        <Box className="col-span-12 md:col-span-8">
          <PrimaryFeaturedArticlesCardSkeleton />
        </Box>
        <Box className="col-span-12 md:col-span-4">
          <FlexBox className="h-full flex-col justify-between gap-5">
            <FeaturedArticlsCardSkeleton />
            <FeaturedArticlsCardSkeleton />
            <FeaturedArticlsCardSkeleton />
            <FeaturedArticlsCardSkeleton />
          </FlexBox>
        </Box>
      </Box>
      <Divider />
    </Box>
  );
};

export const PrimaryFeaturedArticlesCardSkeleton = () => {
  return (
    <FlexBox
      data-slot="featured-article-skeleton"
      data-variant="primary"
      className="relative h-full max-h-[580px] flex-col justify-center overflow-hidden"
    >
      <Box
        data-slot="featured-article-skeleton-media"
        className="absolute h-full w-full"
      />
      <Box
        data-slot="featured-article-skeleton-content"
        className="relative z-[2] m-8 h-full w-1/2 min-w-[450px] p-4"
      >
        <Skeleton variant="text" width="30%" className="mb-8" />
        <Skeleton variant="text" height={"40px"} width="90%" />
        <Skeleton variant="text" height={"40px"} width="80%" />
        <Skeleton variant="text" height={"40px"} width="85%" />
        <Skeleton variant="text" width="100%" className="mt-6" />
        <Skeleton variant="text" width="90%" />
        <Skeleton variant="text" width="95%" />
        <Skeleton variant="text" width="92%" />
      </Box>
    </FlexBox>
  );
};

export const FeaturedArticlsCardSkeleton = () => {
  return (
    <FlexBox className="flex-1">
      <Box className="grid w-full grid-cols-2 gap-4">
        <Skeleton variant="rounded" height={"100%"} className="min-h-[130px]" />
        <FlexBox className="h-full flex-col justify-center py-1">
          <Skeleton
            variant="text"
            height={"12px"}
            width="45%"
            className="mb-2"
          />
          <Skeleton variant="text" height={"20px"} width="90%" />
          <Skeleton variant="text" height={"20px"} width="95%" />
          <Skeleton
            variant="text"
            height={"12px"}
            width="30%"
            className="mt-2"
          />
        </FlexBox>
      </Box>
    </FlexBox>
  );
};
