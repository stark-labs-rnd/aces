import { gql } from "@aces/contentful";

import { cfClient, cfPreviewClient, LinkFragment } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const HyperlinkQuery = gql`
  ${LinkFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    hyperlink(id: $id, preview: $preview, locale: $locale) {
      internalTitle
      title
      link {
        ...InternalLink
        ...ExternalLink
      }
      externalLinkIcon
      sys {
        id
      }
    }
  }
`;

export const fetchHyperlinkData = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: HyperlinkQuery,
      variables: { id, preview, locale },
    });

    return response.data.hyperlink;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
