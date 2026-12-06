import { cache } from "react";

import {
  ButtonFragment,
  cfClient,
  cfPreviewClient,
  gql,
  HyperlinkFragment,
  ImageFragment,
} from "@aces/contentful";
import type { CfImageProps, CfLinkProps } from "@aces/types";

/** A 🔷 Hyperlink entry: a title and an Internal or External Link. */
export interface AppShellLink {
  __typename: "Hyperlink";
  sys?: { id: string };
  internalTitle: string;
  title: string;
  link: CfLinkProps;
}

/** A 🔷 Button entry: a link styled as a button. */
export interface AppShellButton {
  __typename: "Button";
  sys?: { id: string };
  internalTitle: string;
  title: string;
  link: CfLinkProps;
  buttonStyle?: string;
  rightIcon?: string;
}

/** A Dropdown Menu entry: a title and Hyperlinks. */
export interface AppShellDropdown {
  __typename: "DropdownMenu";
  sys?: { id: string };
  internalTitle: string;
  title: string;
  menuItemsCollection: { items: AppShellLink[] };
}

/** Everything the Apps entry holds for the site chrome (header + footer). */
export interface AppShell {
  /** Apps entry id (Live Preview `entryId`). */
  id: string;
  logos: {
    fullColorLogo: CfImageProps;
    knockoutLogo: CfImageProps;
  };
  navigations: {
    main: (AppShellLink | AppShellDropdown | AppShellButton)[];
    secondary: (AppShellLink | AppShellButton)[];
    footer: AppShellLink[];
    privacy: AppShellLink[];
  };
  socials: {
    facebook?: string;
    xTwitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  copyrightText?: string;
}

export const AppShellQuery = gql`
  ${ImageFragment}
  ${HyperlinkFragment}
  ${ButtonFragment}

  fragment DropdownMenu on DropdownMenu {
    internalTitle
    title
    menuItemsCollection(limit: 12) {
      items {
        ...Hyperlink
      }
    }
    sys {
      id
    }
  }

  query ($appId: String!, $preview: Boolean!, $lang: String!) {
    appsCollection(
      where: { appId: $appId }
      limit: 1
      preview: $preview
      locale: $lang
    ) {
      items {
        sys {
          id
        }
        fullColorLogo {
          ...Image
        }
        knockoutLogo {
          ...Image
        }
        mainNavigationCollection(limit: 8) {
          items {
            ...Hyperlink
            ...DropdownMenu
            ...Button
          }
        }
        secondaryNavigationCollection(limit: 6) {
          items {
            ...Hyperlink
            ...Button
          }
        }
        footerNavigationCollection(limit: 10) {
          items {
            ...Hyperlink
          }
        }
        privacyNavigationCollection(limit: 10) {
          items {
            ...Hyperlink
          }
        }
        copyrightText
        facebook
        xTwitter
        instagram
        linkedin
        youtube
      }
    }
  }
`;

/**
 * The Apps entry whose appId matches (aces.config.ts site.appId): logos,
 * navigations, socials and copyright, in one query, cached per request
 * (React `cache`). Server only. Throws when the query fails or there is no
 * such entry.
 */
export const getAppShell = cache(
  async (appId: string, preview: boolean, lang: string): Promise<AppShell> => {
    const client = preview ? cfPreviewClient : cfClient;
    const response = await client.query({
      query: AppShellQuery,
      variables: { appId, preview, lang },
    });
    const app = response.data?.appsCollection?.items?.[0];
    if (!app) throw new Error(`No Apps entry with appId "${appId}"`);

    return {
      id: app.sys.id,
      logos: {
        fullColorLogo: app.fullColorLogo,
        knockoutLogo: app.knockoutLogo,
      },
      navigations: {
        main: app.mainNavigationCollection.items,
        secondary: app.secondaryNavigationCollection.items,
        footer: app.footerNavigationCollection.items,
        privacy: app.privacyNavigationCollection.items,
      },
      socials: {
        facebook: app.facebook,
        xTwitter: app.xTwitter,
        instagram: app.instagram,
        linkedin: app.linkedin,
        youtube: app.youtube,
      },
      copyrightText: app.copyrightText,
    };
  },
);
