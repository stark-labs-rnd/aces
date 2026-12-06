"use client";

import acesConfig from "@aces/config";
import { useEffect, useState } from "react";

import { CfBaseComponent, RouteDirectory } from "@aces/types";
import { useUIState } from "@aces/store";
import { useMediaQuery } from "@aces/hooks";
import { Box, Container, FlexBox, Link } from "@aces/ui";

import {
  MainNavigation,
  MainNavigationMobileSlideTopLevel,
  SecondaryNavigationMobile,
  SecondaryNavigation,
} from "../../navigations";
import { SearchBar } from "../../search";
import { Logo, LogosType, logoVariantFor, ShellSurface } from "../logo/render";
import {
  GlobalSearchButton,
  GlobalSearchDrawer,
  MobileNavigationsButton,
  MobileNavigationsDrawerSlide,
} from "../drawers";
import type {
  AppShellMainNavigationItem,
  AppShellSecondaryNavigationItem,
} from "../services";

interface HeaderProps extends Omit<
  CfBaseComponent,
  "internalTitle" | "__typename"
> {
  logos: LogosType;
  navigations: {
    mainNavigation: AppShellMainNavigationItem[];
    secondaryNavigation: AppShellSecondaryNavigationItem[];
  };
  sticky?: boolean;
  /** Surface of the header band (default "page"); picks the logo variant. */
  surface?: ShellSurface;
  className?: string;
}

/**
 * Site header. Hooks: site-header (data-state="top" | "scrolled",
 * data-sticky), site-header-bar, site-header-logo, site-header-actions
 * (mobile), site-header-nav (desktop), site-header-search.
 */
export const Header = ({
  logos,
  navigations,
  sticky = true,
  surface = "page",
  className,
  id,
  preview,
  lang,
}: HeaderProps) => {
  const { searchOpen } = useUIState();

  const [isScrolled, setIsScrolled] = useState(false);

  // Only for the mobile drawer (outside the page flow); the header layout uses CSS breakpoints.
  const { isSmallerThanLg } = useMediaQuery();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    if (sticky) {
      window.addEventListener("scroll", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }
  }, []);

  const hasMobileNavigation =
    navigations.mainNavigation.length > 0 ||
    navigations.secondaryNavigation.length > 0;

  return (
    <>
      <Box
        data-slot="site-header"
        data-surface={surface}
        data-sticky={sticky ? "" : undefined}
        data-state={isScrolled && !searchOpen ? "scrolled" : "top"}
        className={[
          "top-0 z-[999] w-full",
          sticky ? "sticky" : "relative",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <FlexBox
          component="header"
          data-slot="site-header-bar"
          className="relative z-10 w-full flex-col py-[7px] lg:py-0"
        >
          <Container>
            <div className="grid min-h-[52px] w-full grid-cols-12 lg:min-h-[77px]">
              <div
                data-slot="site-header-logo"
                className="col-span-8 flex items-center justify-start lg:col-span-2"
              >
                <Link href={RouteDirectory.Homepage}>
                  <Logo
                    logos={logos}
                    variant={logoVariantFor(surface)}
                    className="w-[112px] lg:w-[164px]"
                    preview={preview}
                    lang={lang}
                  />
                </Link>
              </div>
              {/* Mobile and desktop navigation are both rendered; CSS breakpoints
                  pick one, so the server HTML is already right (no layout jump). */}
              <div
                data-slot="site-header-actions"
                className="col-span-4 flex items-center justify-end lg:hidden"
              >
                {acesConfig.features.search.enabled && (
                  <div data-slot="site-header-search" className="mr-1">
                    <GlobalSearchButton tone="inherit" variant="standard" />
                  </div>
                )}
                {hasMobileNavigation && <MobileNavigationsButton noToggle />}
              </div>
              <div
                data-slot="site-header-nav"
                className="col-span-10 hidden lg:flex"
              >
                <FlexBox className="flex-1 flex-col items-end justify-end">
                  <SecondaryNavigation
                    data={navigations.secondaryNavigation}
                    id={id}
                    lang={lang}
                  />
                  <FlexBox className="items-center justify-end">
                    <MainNavigation
                      data={navigations.mainNavigation}
                      id={id}
                      lang={lang}
                    />
                    {acesConfig.features.search.enabled && (
                      <FlexBox
                        data-slot="site-header-search"
                        className="min-h-[77px] items-center justify-center lg:ml-2 xl:ml-10"
                      >
                        <GlobalSearchButton tone="action" variant="standard" />
                      </FlexBox>
                    )}
                  </FlexBox>
                </FlexBox>
              </div>
            </div>
          </Container>
        </FlexBox>
        <GlobalSearchDrawer>
          <SearchBar lang={lang} showSearchClose={true} />
        </GlobalSearchDrawer>
      </Box>
      {isSmallerThanLg && (
        <MobileNavigationsDrawerSlide lang={lang}>
          <MainNavigationMobileSlideTopLevel
            data={navigations.mainNavigation}
            id={id}
            lang={lang}
          />
          <SecondaryNavigationMobile
            data={navigations.secondaryNavigation}
            id={id}
            lang={lang}
          />
        </MobileNavigationsDrawerSlide>
      )}
    </>
  );
};
