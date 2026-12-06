"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, FlexBox } from "@aces/ui";

import { CfMenuItemType, isCfMenuItem, MenuLink } from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

interface PrivacyNavigationProps extends Pick<CfBaseComponent, "id" | "lang"> {
  data: CfMenuItemType[];
}

export const PrivacyNavigation = ({
  data,
  id,
  lang,
}: PrivacyNavigationProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  return (
    <FlexBox
      component="ul"
      data-slot="privacy-nav"
      className="m-0 list-none flex-col items-center justify-center gap-2 md:gap-8 p-0 mt-1 md:mt-5 md:flex-row md:justify-end"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "privacyNavigation",
        locale: lang,
      })}
    >
      {items.map((item, index) => {
        const typename = item.__typename;

        if (!typename) {
          return null;
        }

        switch (typename) {
          case "Hyperlink":
            if (isCfMenuItem(item)) {
              return (
                <Box key={index} component="li">
                  <MenuLink
                    link={item.link}
                    title={item.title}
                    lang={lang}
                    hoverEffect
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
