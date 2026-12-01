"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, FlexBox, MenuItem } from "@aces/ui";
import { CfButton, CfButtonProps } from "@aces/cf/lib/cf-button/render";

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
import { headerFont, typography } from "@aces/theme";

interface MainNavigationProps extends Pick<CfBaseComponent, "id" | "lang"> {
  data: (CfMenuItemType | CfDropDownMenuType | CfButtonProps)[];
}

export const MainNavigation = ({ data, id, lang }: MainNavigationProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <FlexBox
      alignItems="center"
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
                    fontSize={typography.subtitle2.fontSize}
                    fontFamily={headerFont.style.fontFamily}
                    style={{
                      display: "block",
                      padding: "1.5rem .25rem",
                    }}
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
                <Box key={index} marginY={2} paddingX={2}>
                  <CfButton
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
