"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box, Divider, List } from "@aces/ui";
import { CfButtonUI, CfButtonUIProps } from "@aces/cf/lib/cf-button/ui";

import {
  CfMenuItemType,
  isCfButton,
  isCfMenuItem,
  MobileMenuItem,
} from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

interface SecondaryNavigationMobileProps extends Pick<
  CfBaseComponent,
  "id" | "lang"
> {
  data: (CfMenuItemType | CfButtonUIProps)[];
}

/** Secondary navigation, mobile drawer. Hook: mobile-secondary-nav. */
export const SecondaryNavigationMobile = ({
  data,
  id,
  lang,
}: SecondaryNavigationMobileProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  return (
    <List
      data-slot="mobile-secondary-nav"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "secondaryNavigation",
        locale: lang,
      })}
    >
      <Divider className="mx-6 my-4" />

      {items.map((item, index) => {
        const typename = item.__typename;

        if (!typename) {
          return null;
        }

        switch (typename) {
          case "Hyperlink":
            if (isCfMenuItem(item)) {
              return (
                <MobileMenuItem
                  key={index}
                  item={item}
                  lang={lang}
                  variant="secondary"
                />
              );
            }
            break;
          case "Button":
            if (isCfButton(item)) {
              return (
                <Box key={index} className="my-2 px-6">
                  <CfButtonUI
                    internalTitle={item.internalTitle}
                    ntExperiencesCollection={item.ntExperiencesCollection}
                    buttonStyle={item.buttonStyle}
                    title={item.title}
                    link={item.link}
                    rightIcon={item.rightIcon}
                    fullWidthMobile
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
    </List>
  );
};
