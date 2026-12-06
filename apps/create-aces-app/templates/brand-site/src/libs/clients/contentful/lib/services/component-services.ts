import { defaultLocale } from "@aces/i18n";

import { cfClient, cfPreviewClient, gql } from "../client";

/** Any entry's id and type, for Live Preview of a single entry (/draft/entries). */
export const EntryQuery = gql`
  query ($id: String!, $preview: Boolean!, $locale: String!) {
    entryCollection(
      where: { sys: { id: $id } }
      limit: 1
      preview: $preview
      locale: $locale
    ) {
      items {
        sys {
          id
        }
        __typename
      }
    }
  }
`;

export const fetchEntryData = async (
  id: string,
  preview = true,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const entryResponse = await client.query({
      query: EntryQuery,
      variables: { id, preview, locale },
    });

    return entryResponse.data.entryCollection.items;
  } catch (error) {
    console.error("Error fetching entry data:", error);
    throw error;
  }
};
