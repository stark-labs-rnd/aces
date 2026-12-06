"use client";

import { useUIState } from "@aces/store";
import { Slide, Container, FlexBox } from "@aces/ui";

interface GlobalSearchDrawerProps {
  children: React.ReactNode;
}

/** Search panel under the header. Hook: search-drawer. */
export const GlobalSearchDrawer = ({ children }: GlobalSearchDrawerProps) => {
  const { searchOpen } = useUIState();

  return (
    <Slide in={searchOpen} direction="down" mountOnEnter unmountOnExit>
      <FlexBox
        data-slot="search-drawer"
        data-surface="page"
        className="absolute w-full pt-2 pb-5"
      >
        <Container>{children}</Container>
      </FlexBox>
    </Slide>
  );
};
