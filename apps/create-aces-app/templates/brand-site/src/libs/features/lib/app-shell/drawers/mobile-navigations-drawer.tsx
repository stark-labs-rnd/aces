"use client";

import { useState, useEffect } from "react";

import { useUIState } from "@aces/store";
import { defaultLocale, getLocale, Locale } from "@aces/i18n";
import {
  Drawer,
  Box,
  List,
  FlexBox,
  Button,
  Icon,
  Skeleton,
  Divider,
  H6,
} from "@aces/ui";

import { MobileNavigationsButton } from "./mobile-navigations-button";
import { MobileMenuSlideMenuItem } from "../../navigations";

export interface MobileNavigationsDrawerHeaderProps {
  lang: Locale;
}

export const MobileNavigationsDrawerHeader = ({
  lang = defaultLocale,
}: MobileNavigationsDrawerHeaderProps) => {
  const [t, setT] = useState<{ back: string }>();

  const { mobileMenuSlide, setMobileMenuSlide } = useUIState();

  const handleDrawerSlide = () => {
    setMobileMenuSlide(false);
  };

  useEffect(() => {
    const fetchLocale = async () => {
      const localeData = await getLocale(lang, "common");
      setT(localeData);
    };

    fetchLocale();
  }, [lang]);

  return (
    <Box data-slot="mobile-drawer-header">
      <FlexBox className="items-center justify-between px-4">
        <FlexBox className="content-center">
          {mobileMenuSlide && (
            <Button
              variant="ghost"
              className="p-0"
              onClick={handleDrawerSlide}
              startIcon={<Icon icon="ChevronLeft" />}
            >
              {t ? (
                <H6 component="span">{t.back}</H6>
              ) : (
                <Skeleton variant="text" width={40} />
              )}
            </Button>
          )}
        </FlexBox>
        <MobileNavigationsButton defaultState="Close" noToggle tone="muted" />
      </FlexBox>
      <Divider className="mx-6 my-2" />
    </Box>
  );
};

interface MobileNavigationsDrawerProps {
  children: React.ReactNode;
  lang: Locale;
}

const drawerMaxWidth = 350;

/**
 * Mobile navigation drawer (right side sheet). Hooks: mobile-drawer
 * (data-state="top" | "submenu"), mobile-drawer-header, mobile-drawer-track.
 */
export const MobileNavigationsDrawerSlide = ({
  children,
  lang = defaultLocale,
}: MobileNavigationsDrawerProps) => {
  const {
    mobileMenuOpen,
    mobileMenuSlide,
    setMobileMenuOpen,
    setMobileMenuSlide,
  } = useUIState();

  const handleDrawerClose = () => {
    setMobileMenuOpen(false);
    setMobileMenuSlide(false);
  };

  return (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={handleDrawerClose}
      minWidth={drawerMaxWidth}
      hideBackdrop
      PaperProps={{ elevation: 0 }}
    >
      <Box
        role="presentation"
        data-slot="mobile-drawer"
        data-surface="page"
        data-state={mobileMenuSlide ? "submenu" : "top"}
        className="min-h-full"
      >
        <List className="overflow-hidden">
          <MobileNavigationsDrawerHeader lang={lang} />
          <FlexBox
            data-slot="mobile-drawer-track"
            className={
              mobileMenuSlide
                ? "w-[200%] -translate-x-1/2"
                : "w-[200%] translate-x-0"
            }
          >
            <Box className="flex-1">{children}</Box>
            <Box className="flex-1">
              {mobileMenuSlide && <MobileMenuSlideMenuItem lang={lang} />}
            </Box>
          </FlexBox>
        </List>
      </Box>
    </Drawer>
  );
};
