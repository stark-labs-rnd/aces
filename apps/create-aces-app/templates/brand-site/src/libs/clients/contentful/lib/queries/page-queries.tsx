import { gql } from "../client";
import { MetadataFragment } from "./metadata-queries";

export const DefaultPageBodyQuery = gql`
  query ($id: String!, $preview: Boolean!, $locale: String) {
    page(id: $id, preview: $preview, locale: $locale) {
      pageBodyCollection {
        items {
          # Any entry: __typename picks the component from the registry.
          ... on Entry {
            sys {
              id
            }
          }
          __typename
        }
      }
    }
  }
`;

export const PageQuery = gql`
  ${MetadataFragment}

  query ($slug: String!, $preview: Boolean!, $locale: String) {
    pageCollection(
      where: { slug: $slug }
      limit: 1
      preview: $preview
      locale: $locale
    ) {
      items {
        title
        slug
        specialtyPage
        seo {
          ...Metadata
        }
        sys {
          id
        }
      }
    }
  }
`;

export const SpecialtyPageQuery = gql`
  ${MetadataFragment}

  query ($specialtyPage: String!, $preview: Boolean!, $locale: String) {
    pageCollection(
      where: { specialtyPage: $specialtyPage }
      limit: 1
      preview: $preview
      locale: $locale
    ) {
      items {
        title
        slug
        seo {
          ...Metadata
        }
        sys {
          id
        }
      }
    }
  }
`;
