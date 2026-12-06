import { gql } from "@aces/contentful";

import { cfClient, cfPreviewClient, ImageFragment } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

/** 🌐 Quote: what a 🌐 Person said (testimonial, pull quote, press). */
export const QuoteFragment = gql`
  ${ImageFragment}

  fragment Quote on Quote {
    internalTitle
    quote
    source
    person {
      name
      role
      profileImage {
        ...Image
      }
      sys {
        id
      }
    }
    sys {
      id
    }
  }
`;

export const QuoteQuery = gql`
  ${QuoteFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    quote(id: $id, preview: $preview, locale: $locale) {
      ...Quote
    }
  }
`;

export const fetchQuoteData = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: QuoteQuery,
      variables: { id, preview, locale },
    });
    return response.data.quote;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
