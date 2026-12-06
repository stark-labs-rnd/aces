"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent } from "@aces/types";
import { Box } from "@aces/ui";
import { CfButtonUI, CfButtonUIProps } from "@aces/cf/lib/cf-button/ui";

import {
  CfDropDownMenuType,
  CfMenuItemType,
  MobileMenuSlideItem,
  isCfButton,
  isCfDropDownMenu,
  isCfMenuItem,
  MobileMenuItem,
} from "../menus";
import { useOptimizedNestedList } from "@aces/optimization/nested";

interface MainNavigationMobileSlideTopLevelProps extends Pick<
  CfBaseComponent,
  "id" | "lang"
> {
  data: (CfMenuItemType | CfDropDownMenuType | CfButtonUIProps)[];
}

/** Main navigation, mobile drawer. Hook: mobile-main-nav. */
export const MainNavigationMobileSlideTopLevel = ({
  data,
  id,
  lang,
}: MainNavigationMobileSlideTopLevelProps) => {
  // Optimization: nested Hyperlink / Button variants (no-op when not optimized).
  const items = useOptimizedNestedList(data);
  return (
    <Box
      data-slot="mobile-main-nav"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "mainNavigation",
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
              return <MobileMenuItem key={index} item={item} lang={lang} />;
            }
            break;
          case "DropdownMenu":
            if (isCfDropDownMenu(item)) {
              return <MobileMenuSlideItem key={index} item={item} />;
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
    </Box>
  );
};
