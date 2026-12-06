"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, FlexBox } from "@aces/ui";

import { CfMenuItemType, isCfMenuItem, MenuLink } from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

interface FooterNavigationProps extends Pick<CfBaseComponent, "id" | "lang"> {
  data: CfMenuItemType[];
}

export const FooterNavigation = ({ data, id, lang }: FooterNavigationProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  return (
    <FlexBox
      component="ul"
      data-slot="footer-nav"
      className="m-0 list-none flex-col items-center justify-center gap-4 md:gap-8 p-0 mt-6 md:mt-0 md:flex-row md:justify-end"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "footerNavigation",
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
