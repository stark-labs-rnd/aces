import { gql } from "@aces/contentful";

import { cfClient, cfPreviewClient } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const RichTextRenderQuery = gql`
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
      }
    }
  }
`;

export const fetchRichTextEmbedEntry = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: RichTextRenderQuery,
      variables: { id, preview, locale },
    });

    if (response?.data?.entryCollection?.items?.length) {
      return response.data.entryCollection.items[0];
    }

    return null;
  } catch (error) {
    console.error(`Error fetching entry with ID ${id}:`, error);
    return null;
  }
};

/**
 * A Dynamic Tag (Contentful Personalization merge tag, content type
 * nt_mergetag) embedded inline in rich text: "Storage near {{city}}".
 */
export interface DynamicTagData {
  ntName?: string | null;
  ntMergetagId: string;
  ntFallback?: string | null;
}

const DynamicTagQuery = gql`
  query ($id: String!, $preview: Boolean!, $locale: String!) {
    ntMergetag(id: $id, preview: $preview, locale: $locale) {
      ntName
      ntMergetagId
      ntFallback
    }
  }
`;

export const fetchDynamicTag = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
): Promise<DynamicTagData | null> => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: DynamicTagQuery,
      variables: { id, preview, locale },
    });
    return response?.data?.ntMergetag ?? null;
  } catch (error) {
    console.error(`Error fetching Dynamic Tag ${id}:`, error);
    return null;
  }
};
