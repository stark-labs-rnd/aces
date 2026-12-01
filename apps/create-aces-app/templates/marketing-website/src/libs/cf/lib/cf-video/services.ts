import { gql } from "@aces/contentful";

import { cfClient, cfPreviewClient } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

/** 🌐 Video: semantic video content (URL or uploaded file). */
export const VideoFragment = gql`
  fragment Video on Video {
    title
    url
    file {
      url
      contentType
    }
    posterImage {
      image {
        url
      }
      altText
    }
    transcript
    sys {
      id
    }
  }
`;

export const VideoQuery = gql`
  ${VideoFragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    video(id: $id, preview: $preview, locale: $locale) {
      ...Video
    }
  }
`;

export const fetchVideoData = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  try {
    const response = await client.query({
      query: VideoQuery,
      variables: { id, preview, locale },
    });

    return response.data.video;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
