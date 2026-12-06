"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, FlexBox, MenuItem } from "@aces/ui";
import { CfButtonUI, CfButtonUIProps } from "@aces/cf/lib/cf-button/ui";

import {
  CfDropDownMenuType,
  CfMenuItemType,
  DropdownMenu,
  isCfButton,
  isCfDropDownMenu,
  isCfMenuItem,
  MenuLink,
} from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

interface MainNavigationProps extends Pick<CfBaseComponent, "id" | "lang"> {
  data: (CfMenuItemType | CfDropDownMenuType | CfButtonUIProps)[];
}

/** Desktop main navigation. Hooks: main-nav, main-nav-button. */
export const MainNavigation = ({ data, id, lang }: MainNavigationProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <FlexBox
      component="ul"
      data-slot="main-nav"
      className="m-0 list-none items-center p-0"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "mainNavigation",
        locale: lang,
      })}
    >
      {items.map((item, index) => {
        if (!item.__typename) return null;

        switch (item.__typename) {
          case "Hyperlink":
            if (isCfMenuItem(item)) {
              return (
                <MenuItem key={index} noPadding>
                  <MenuLink
                    link={item.link}
                    title={item.title}
                    lang={lang}
                    className="block px-1 py-6"
                  />
                </MenuItem>
              );
            }
            break;
          case "DropdownMenu":
            if (isCfDropDownMenu(item)) {
              return (
                <DropdownMenu
                  key={index}
                  title={item.title}
                  menu={item.menuItemsCollection.items}
                  lang={lang}
                />
              );
            }
            break;
          case "Button":
            if (isCfButton(item)) {
              return (
                <Box
                  key={index}
                  component="li"
                  data-slot="main-nav-button"
                  className="my-2 px-2"
                >
                  <CfButtonUI
                    internalTitle={item.internalTitle}
                    ntExperiencesCollection={item.ntExperiencesCollection}
                    buttonStyle={item.buttonStyle}
                    title={item.title}
                    link={item.link}
                    rightIcon={item.rightIcon}
                    __typename={item.__typename}
                    id={item?.sys?.id || ""}
                    preview={item.preview}
                    lang={lang}
                  />
                </Box>
              );
            }
            break;
          default:
            return null;
        }
      })}
    </FlexBox>
  );
};
