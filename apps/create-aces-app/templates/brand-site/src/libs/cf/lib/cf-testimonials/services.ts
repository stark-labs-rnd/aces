import { gql } from "@aces/contentful";

import { defaultLocale } from "@aces/i18n";
import { cfClient, cfPreviewClient } from "@aces/contentful";

import { QuoteFragment } from "../cf-quote/services";

export const TestimonialsQuery = gql`
  ${QuoteFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    testimonials(id: $id, preview: $preview, locale: $locale) {
      internalTitle
      headline
      layout
      quotesCollection(limit: 24) {
        items {
          ...Quote
        }
      }
      sys {
        id
      }
    }
  }
`;

export const fetchTestimonialsData = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: TestimonialsQuery,
      variables: { id, preview, locale },
    });

    return response.data.testimonials;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
