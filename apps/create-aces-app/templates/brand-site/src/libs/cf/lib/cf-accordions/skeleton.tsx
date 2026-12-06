import { Box, Container, FlexBox, Icon, Skeleton } from "@aces/ui";

const SkeletonRow = () => (
  <FlexBox className="relative my-2 h-20 items-center justify-end">
    <Skeleton height="100%" width="100%" className="absolute" />
    <Icon
      icon="ExpandMore"
      size={24}
      className="relative z-[2] mr-6 flex items-center justify-center text-muted"
    />
  </FlexBox>
);

export const AccordionsSkeleton = () => {
  return (
    <Container>
      <Box className="my-8 md:my-12">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </Box>
    </Container>
  );
};
