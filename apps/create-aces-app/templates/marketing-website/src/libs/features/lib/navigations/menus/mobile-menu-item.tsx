"use client";

import { useUIState } from "@aces/store";

import { defaultLocale, Locale } from "@aces/i18n";
import { CustomCssProps } from "@aces/types";
import { Text, List, ListItem, ListItemButton, Icon, FlexBox } from "@aces/ui";
import { CfLink } from "@aces/cf/lib/cf-link/render";

import { CfDropDownMenuType, CfMenuItemType } from ".";
import { useOptimizedNested } from "@aces/optimization/nested";
import { showsExternalIcon } from "@aces/cf/lib/cf-link/resolve";

export const mobileMenuPaddingStyle = "1rem 1.5rem";

interface MobileMenuItemProps {
  item: CfMenuItemType;
  lang: Locale;
  fontSize?: string;
  style?: CustomCssProps;
}

export const MobileMenuItem = ({
  item: baseline,
  lang = defaultLocale,
  fontSize,
  style,
}: MobileMenuItemProps) => {
  // Optimization: the visitor's variant of this Hyperlink (no-op when not optimized).
  const item = useOptimizedNested(baseline.sys?.id, baseline);
  const { setMobileMenuOpen } = useUIState();

  const handleDrawerClose = () => {
    setMobileMenuOpen(false);
  };

  if (!item) return null;

  return (
    <CfLink
      link={item.link}
      lang={lang}
      style={{
        display: "block",
      }}
    >
      <ListItem disablePadding>
        <ListItemButton
          onClick={handleDrawerClose}
          style={{ padding: mobileMenuPaddingStyle, ...style }}
        >
          <FlexBox alignItems="center">
            <Text
              style={{
                fontSize: fontSize,
              }}
            >
              {item.title}
            </Text>
            {showsExternalIcon(item.link) && (
              <Icon
                icon="OpenInNew"
                size={16}
                marginLeft={4}
                aria-label="opens in new window"
                role="img"
                aria-hidden={false}
              />
            )}
          </FlexBox>
        </ListItemButton>
      </ListItem>
    </CfLink>
  );
};

interface MobileMenuSlideItemProps {
  item: CfDropDownMenuType;
}

export const MobileMenuSlideItem = ({ item }: MobileMenuSlideItemProps) => {
  const { setMobileMenuSlide, setActiveMenuSlide } = useUIState();

  const handleDrawerSlide = () => {
    setActiveMenuSlide(item);
    setMobileMenuSlide(true);
  };

  return (
    <ListItem disablePadding>
      <ListItemButton
        onClick={handleDrawerSlide}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: mobileMenuPaddingStyle,
        }}
      >
        <Text>{item.title}</Text>
        <Icon icon="ChevronRight" />
      </ListItemButton>
    </ListItem>
  );
};

interface MobileMenuSlideMenuItemProps {
  lang: Locale;
}

export const MobileMenuSlideMenuItem = ({
  lang = defaultLocale,
}: MobileMenuSlideMenuItemProps) => {
  const { activeMenuSlide } = useUIState();

  return (
    <ListItem disablePadding style={{ width: "100%" }}>
      <List style={{ width: "100%" }}>
        <ListItem
          style={{
            padding: mobileMenuPaddingStyle,
          }}
        >
          <Text.SubtitleSmall>{activeMenuSlide.title}</Text.SubtitleSmall>
        </ListItem>
        {activeMenuSlide &&
          activeMenuSlide.menuItemsCollection.items.map(
            (menuItem: CfMenuItemType, index: number) => (
              <MobileMenuItem key={index} item={menuItem} lang={lang} />
            ),
          )}
      </List>
    </ListItem>
  );
};
