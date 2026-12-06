import { gql } from "@aces/contentful";

import {
  ButtonFragment,
  cfClient,
  HyperlinkFragment,
  cfPreviewClient,
} from "@aces/contentful";

/** Navigation links are 🔷 Hyperlink entries (the shared Hyperlink fragment). */
export const MenuItemFragment = HyperlinkFragment;

export const DropdownMenuFragment = gql`
  ${MenuItemFragment}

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
`;

export const HeaderNavigationsQuery = gql`
  ${MenuItemFragment}
  ${DropdownMenuFragment}
  ${ButtonFragment}

  query ($id: String!, $preview: Boolean!, $lang: String!) {
    appsCollection(
      where: { appId: $id }
      limit: 1
      preview: $preview
      locale: $lang
    ) {
      items {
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
      }
    }
  }
`;

export const FooterNavigationsQuery = gql`
  ${MenuItemFragment}

  query ($id: String!, $preview: Boolean!, $lang: String!) {
    appsCollection(
      where: { appId: $id }
      limit: 1
      preview: $preview
      locale: $lang
    ) {
      items {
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
      }
    }
  }
`;

export const fetchHeaderNavigationsData = async (
  id: string,
  preview: boolean,
  lang: string,
) => {
  const client = preview ? cfPreviewClient : cfClient;

  try {
    const response = await client.query({
      query: HeaderNavigationsQuery,
      variables: { id, preview, lang },
    });

    return {
      mainNavigation:
        response.data.appsCollection.items[0].mainNavigationCollection.items,
      secondaryNavigation:
        response.data.appsCollection.items[0].secondaryNavigationCollection
          .items,
    };
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};

export const fetchFooterNavigationsData = async (
  id: string,
  preview: boolean,
  lang: string,
) => {
  const client = preview ? cfPreviewClient : cfClient;

  try {
    const response = await client.query({
      query: FooterNavigationsQuery,
      variables: { id, preview, lang },
    });

    return {
      footerNavigation:
        response.data.appsCollection.items[0].footerNavigationCollection.items,
      privacyNavigation:
        response.data.appsCollection.items[0].privacyNavigationCollection.items,
    };
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
