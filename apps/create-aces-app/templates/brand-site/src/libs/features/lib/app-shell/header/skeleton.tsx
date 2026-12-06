import { Box, Container, FlexBox, Skeleton } from "@aces/ui";

import { NavigationSkeleton } from "../../navigations";

export const HeaderSkeleton = () => {
  return (
    <>
      <Box className="h-20" />
      <FlexBox
        component="header"
        data-slot="site-header"
        data-surface="page"
        data-state="loading"
        className="fixed top-0 z-[1000] h-20 w-full items-center justify-center"
      >
        <Container>
          <FlexBox className="items-center justify-between">
            <Skeleton width={250} height={48} />
            <NavigationSkeleton />
          </FlexBox>
        </Container>
      </FlexBox>
    </>
  );
};
