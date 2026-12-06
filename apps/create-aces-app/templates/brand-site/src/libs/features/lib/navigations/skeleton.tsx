import { FlexBox, Skeleton } from "@aces/ui";

export const NavigationSkeleton = () => {
  return (
    <FlexBox className="items-center justify-center">
      <FlexBox className="hidden items-center justify-between md:flex">
        <Skeleton width={68} height={10} className="ml-3" />
        <Skeleton width={68} height={10} className="ml-3" />
        <Skeleton width={68} height={10} className="ml-3" />
      </FlexBox>
    </FlexBox>
  );
};
