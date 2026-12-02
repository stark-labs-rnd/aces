"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { typography } from "@aces/theme";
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
      alignItems="center"
      justifyContent={{ xs: "center", md: "flex-end" }}
      flexDirection={{ xs: "column", md: "row" }}
      marginTop={{ xs: 6, md: 0 }}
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
                <Box
                  key={index}
                  style={{
                    marginTop: { xs: index !== 0 ? 4 : 0, md: 0 },
                    marginLeft: { xs: 0, md: index !== 0 ? 8 : 0 },
                  }}
                >
                  <MenuLink
                    link={item.link}
                    title={item.title}
                    lang={lang}
                    fontSize={typography.caption2.fontSize}
                    hoverEffect
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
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
