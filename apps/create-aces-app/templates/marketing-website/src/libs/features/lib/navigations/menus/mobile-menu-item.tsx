"use client";

import { useUIState } from "@aces/store";

import { defaultLocale, Locale } from "@aces/i18n";
import { Text, List, ListItem, ListItemButton, Icon, FlexBox } from "@aces/ui";
import { CfLink } from "@aces/cf/lib/cf-link/render";

import { CfDropDownMenuType, CfMenuItemType } from ".";
import { useOptimizedNested } from "@aces/optimization/nested";
import { showsExternalIcon } from "@aces/cf/lib/cf-link/resolve";

/** Padding of a mobile menu row ("1rem 1.5rem"). */
export const mobileMenuPaddingClass = "px-6 py-4";

interface MobileMenuItemProps {
  item: CfMenuItemType;
  lang: Locale;
  /**
   * Skin hook (data-variant on mobile-menu-item): "secondary" is the small
   * uppercase style of the secondary navigation.
   */
  variant?: "default" | "secondary";
}

/** Mobile drawer link row. Hooks: mobile-menu-item (data-variant). */
export const MobileMenuItem = ({
  item: baseline,
  lang = defaultLocale,
  variant = "default",
}: MobileMenuItemProps) => {
  // Optimization: the visitor's variant of this Hyperlink (no-op when not optimized).
  const item = useOptimizedNested(baseline);
  const { setMobileMenuOpen } = useUIState();

  const handleDrawerClose = () => {
    setMobileMenuOpen(false);
  };

  if (!item) return null;

  return (
    <CfLink link={item.link} lang={lang} className="block">
      <ListItem disablePadding>
        <ListItemButton
          onClick={handleDrawerClose}
          className={mobileMenuPaddingClass}
        >
          <FlexBox
            data-slot="mobile-menu-item"
            data-variant={variant}
            className="items-center"
          >
            <span data-slot="mobile-menu-item-text">{item.title}</span>
            {showsExternalIcon(item.link) && (
              <Icon
                icon="OpenInNew"
                size={16}
                className="ml-4"
                aria-label="opens in new window"
                role="img"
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

/** Mobile row that opens a dropdown's submenu. Hook: mobile-menu-item. */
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
        className={`flex items-center justify-between ${mobileMenuPaddingClass}`}
      >
        <span
          data-slot="mobile-menu-item"
          data-variant="submenu"
          className="flex-1"
        >
          <span data-slot="mobile-menu-item-text">{item.title}</span>
        </span>
        <Icon icon="ChevronRight" />
      </ListItemButton>
    </ListItem>
  );
};

interface MobileMenuSlideMenuItemProps {
  lang: Locale;
}

/** The open submenu (second panel of the mobile drawer). */
export const MobileMenuSlideMenuItem = ({
  lang = defaultLocale,
}: MobileMenuSlideMenuItemProps) => {
  const { activeMenuSlide } = useUIState();

  return (
    <ListItem disablePadding className="w-full">
      <List className="w-full">
        <ListItem className={mobileMenuPaddingClass}>
          <Text.SubtitleSmall data-slot="mobile-submenu-title">
            {activeMenuSlide.title}
          </Text.SubtitleSmall>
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
