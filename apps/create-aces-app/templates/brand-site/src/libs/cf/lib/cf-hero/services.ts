import { gql } from "@aces/contentful";

import {
  ButtonFragment,
  cfClient,
  cfPreviewClient,
  ImageFragment,
} from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const HeroQuery = gql`
  ${ImageFragment}
  ${ButtonFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    hero(id: $id, preview: $preview, locale: $locale) {
      internalTitle
      headline
      subhead
      buttonsCollection(limit: 2) {
        items {
          ...Button
        }
      }
      image {
        ...Image
      }
      fullOverlay
      slim
      sys {
        id
      }
    }
  }
`;

export const fetchHero = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: HeroQuery,
      variables: { id, preview, locale },
    });

    return response.data.hero;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
