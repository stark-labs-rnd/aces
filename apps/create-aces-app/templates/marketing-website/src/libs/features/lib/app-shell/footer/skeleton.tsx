import { Container, FlexBox, Skeleton } from "@aces/ui";

import { NavigationSkeleton } from "../../navigations";

export const FooterSkeleton = () => {
  return (
    <FlexBox
      component="footer"
      data-slot="site-footer"
      data-surface="page"
      data-state="loading"
      className="min-h-20 w-full items-center justify-center py-8 md:py-10"
    >
      <Container>
        <FlexBox className="items-center justify-between">
          <Skeleton width={250} height={48} />
          <NavigationSkeleton />
        </FlexBox>
      </Container>
    </FlexBox>
  );
};
