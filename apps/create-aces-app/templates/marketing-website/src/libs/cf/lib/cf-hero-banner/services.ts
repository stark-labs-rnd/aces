import { gql } from "@aces/contentful";

import { ButtonFragment, cfClient, cfPreviewClient, ImageFragment } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const HeroBannerQuery = gql`
  ${ImageFragment}
  ${ButtonFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    heroBanner(id: $id, preview: $preview, locale: $locale) {
      internalTitle
      layout
      headline
      subhead
      bodyCopy {
        json
      }
      buttonsCollection(limit: 3) {
        items {
          ...Button
        }
      }
      media {
        ...Image
      }
      fullOverlay
      slim
      mediaAlignment
      theme
      sys {
        id
      }
    }
  }
`;

export const fetchHeroBannerData = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: HeroBannerQuery,
      variables: { id, preview, locale },
    });
    return response.data.heroBanner;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
