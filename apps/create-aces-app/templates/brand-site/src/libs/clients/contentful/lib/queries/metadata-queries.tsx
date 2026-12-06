import { gql } from "../client";

/** SEO fields of a 🌐 Metadata entry (a page type's `seo` field). */
export const MetadataFragment = gql`
  fragment Metadata on Metadata {
    title
    description
    socialTitle
    socialDescription
    socialImage {
      url
    }
    searchEngineVisibility
    searchIndex
    keywords
    schema
  }
`;
