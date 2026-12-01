import { gql } from "../client";

import { ImageFragment } from "./component-queries";

export const TestimonialFragment = gql`
  ${ImageFragment}

  fragment Testimonial on Testimonial {
    name
    role
    description {
      json
    }
    profileImage {
      ...Image
    }
  }
`;

export const AuthorFragment = gql`
  ${ImageFragment}

  fragment Author on Person {
    name
    role
    description
    bio {
      json
    }
    profileImage {
      ...Image
    }
    sys {
      id
    }
  }
`;

/** Contentful tags on an entry (used to group and filter articles). */
export const TagsFragment = gql`
  fragment Tags on ContentfulMetadata {
    tags {
      id
      name
    }
  }
`;

/**
 * Tags in use across articles. GraphQL has no tag collection, so the tag list
 * is derived from the articles themselves (also gives per-tag counts, and only
 * lists tags that actually have articles).
 */
export const ArticleTagsQuery = gql`
  ${TagsFragment}

  query ($preview: Boolean!, $locale: String!) {
    articleCollection(preview: $preview, locale: $locale, limit: 1000) {
      items {
        slug
        contentfulMetadata {
          ...Tags
        }
      }
    }
  }
`;
