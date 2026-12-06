"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, FlexBox, MenuItem } from "@aces/ui";
import { CfButtonUI, CfButtonUIProps } from "@aces/cf/lib/cf-button/ui";

import { CfMenuItemType, isCfButton, isCfMenuItem, MenuLink } from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

const JUSTIFY = {
  "flex-start": "justify-start",
  center: "justify-center",
  "flex-end": "justify-end",
};

interface SecondaryNavigationProps extends Pick<
  CfBaseComponent,
  "id" | "lang"
> {
  data: (CfMenuItemType | CfButtonUIProps)[];
  align?: "flex-start" | "center" | "flex-end";
}

/**
 * Desktop secondary (utility) navigation above the main navigation.
 * Hooks: secondary-nav, secondary-nav-list, secondary-nav-button.
 */
export const SecondaryNavigation = ({
  data,
  align = "flex-end",
  id,
  lang,
}: SecondaryNavigationProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <FlexBox
      data-slot="secondary-nav"
      className="relative z-[1000] w-full justify-end"
    >
      <FlexBox
        component="ul"
        data-slot="secondary-nav-list"
        className={`m-0 list-none p-0 ${JUSTIFY[align]}`}
        {...ContentfulLivePreview.getProps({
          entryId: id,
          fieldId: "secondaryNavigation",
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
                      className="block py-2"
                    />
                  </MenuItem>
                );
              }
              break;
            case "Button":
              if (isCfButton(item)) {
                return (
                  <Box
                    key={index}
                    component="li"
                    data-slot="secondary-nav-button"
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
    </FlexBox>
  );
};
