import { gql } from "@aces/contentful";

import {
  ButtonFragment,
  cfClient,
  cfPreviewClient,
  ImageFragment,
} from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";
import { VideoFragment } from "../cf-video/services";

export const LockupFragement = gql`
  ${ButtonFragment}
  ${ImageFragment}
  ${VideoFragment}

  fragment Lockup on Lockup {
    internalTitle
    headline
    subhead
    bodyCopy {
      json
    }
    buttonsCollection(limit: 2) {
      items {
        ...Button
      }
    }
    media {
      __typename
      ...Image
      ...Video
    }
    mediaSize
    mediaAlignment
    mediaBleed
    style
    tags
    sys {
      id
    }
  }
`;

export const LockupQuery = gql`
  ${LockupFragement}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    lockup(id: $id, preview: $preview, locale: $locale) {
      ...Lockup
    }
  }
`;

export const fetchLockup = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: LockupQuery,
      variables: { id, preview, locale },
    });
    return response.data.lockup;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
