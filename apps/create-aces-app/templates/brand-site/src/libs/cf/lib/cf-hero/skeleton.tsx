import { Box, Skeleton } from "@aces/ui";

export const HeroSkeleton = () => {
  return (
    <Box data-slot="hero-skeleton" className="relative">
      <Skeleton width={"100%"} height={400} />
      <Box className="absolute inset-0 z-[1] flex flex-col items-center justify-center">
        <Skeleton variant="text" width={"50%"} height={16} />
        <Skeleton variant="text" width={"40%"} height={16} className="my-1" />
        <Skeleton variant="rounded" width={140} height={40} className="my-1" />
      </Box>
    </Box>
  );
};
