import { cache } from "react";

import type { CfImageProps } from "@aces/types";

import {
  fetchFooterNavigationsData,
  fetchHeaderNavigationsData,
} from "../navigations/services";
import type { CfMenuItemType, CfDropDownMenuType } from "../navigations/menus";
import type { CfButtonUIProps } from "@aces/cf/lib/cf-button/ui";

import { fetchHeaderData } from "./header/services";
import { fetchFooterData } from "./footer/services";
import type { SocialsProps } from "./socials/render";

/** Items of the Apps entry's navigation collections. */
export type AppShellMainNavigationItem =
  CfMenuItemType | CfDropDownMenuType | CfButtonUIProps;
export type AppShellSecondaryNavigationItem = CfMenuItemType | CfButtonUIProps;

/**
 * Everything the site chrome (header + footer) shows, from the Apps entry.
 * Build a custom header/footer from it with `HeaderServer render={…}` /
 * `FooterServer render={…}`, or call `getAppShell` yourself.
 */
export interface AppShell {
  /** Apps entry id (Live Preview `entryId`). */
  id: string;
  logos: {
    fullColorLogo: CfImageProps;
    knockoutLogo: CfImageProps;
  };
  navigations: {
    main: AppShellMainNavigationItem[];
    secondary: AppShellSecondaryNavigationItem[];
    footer: CfMenuItemType[];
    privacy: CfMenuItemType[];
  };
  socials: SocialsProps;
  copyrightText?: string;
}

/**
 * Header + footer data for an app, fetched once per request: header and
 * footer (or any custom chrome) calling it with the same arguments share
 * one set of Contentful queries (React `cache`). Server only.
 * Throws when a query fails; callers fall back to their skeletons.
 */
export const getAppShell = cache(
  async (appId: string, preview: boolean, lang: string): Promise<AppShell> => {
    const [headerData, footerData, headerNavigations, footerNavigations] =
      await Promise.all([
        fetchHeaderData(appId, preview, lang),
        fetchFooterData(appId, preview, lang),
        fetchHeaderNavigationsData(appId, preview, lang),
        fetchFooterNavigationsData(appId, preview, lang),
      ]);

    return {
      id: headerData.sys.id,
      logos: {
        fullColorLogo: headerData.fullColorLogo,
        knockoutLogo: headerData.knockoutLogo,
      },
      navigations: {
        main: headerNavigations.mainNavigation,
        secondary: headerNavigations.secondaryNavigation,
        footer: footerNavigations.footerNavigation,
        privacy: footerNavigations.privacyNavigation,
      },
      socials: {
        facebook: footerData.facebook,
        xTwitter: footerData.xTwitter,
        instagram: footerData.instagram,
        linkedin: footerData.linkedin,
        youtube: footerData.youtube,
      },
      copyrightText: footerData.copyrightText,
    };
  },
);
