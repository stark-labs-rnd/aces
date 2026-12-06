import { Box, Container, FlexBox, Skeleton } from "@aces/ui";

export const BannerSkeleton = () => {
  return (
    <Container>
      <FlexBox
        data-slot="banner-skeleton"
        className="relative my-4 h-[275px] md:my-8"
      >
        <Skeleton height="100%" width="100%" className="absolute inset-0" />
        <FlexBox className="relative w-full items-center justify-between px-10 py-4">
          <Box>
            <Skeleton
              variant="text"
              width="400px"
              className="mb-2 bg-surface"
            />
            <Skeleton
              variant="text"
              width="300px"
              className="mb-2 bg-surface"
            />
          </Box>
          <Box>
            <Skeleton width={120} height={40} className="bg-surface" />
          </Box>
        </FlexBox>
      </FlexBox>
    </Container>
  );
};
