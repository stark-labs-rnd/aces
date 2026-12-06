import { Box, Card, Skeleton } from "@aces/ui";

export const ResultsCardSkeleton = () => {
  return (
    <Card data-surface="page">
      <Box className="p-5">
        <Skeleton variant="text" width={60} className="mb-4" />
        <Skeleton variant="text" width={120} className="mb-4" />
        <Box>
          <Skeleton variant="text" width={"100%"} className="mb-1" />
          <Skeleton variant="text" width={"80%"} className="mb-1" />
        </Box>
      </Box>
    </Card>
  );
};

export const ResultsItemSkeleton = () => {
  return (
    <Box className="my-2">
      <Skeleton variant="text" width={120} className="mb-2" />
      <Skeleton variant="text" width={"100%"} className="mb-2" />
      <Skeleton variant="text" width={60} />
    </Box>
  );
};
