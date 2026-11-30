import { gql } from "../client";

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

export const PageLinkFragment = gql`
  fragment PageLink on Page {
    slug
    specialtyPage
    parentPage {
      slug
      specialtyPage
    }
  }
`;

export const ArticleLinkFragment = gql`
  fragment ArticleLink on Article {
    slug
  }
`;

export const PdfLinkFragment = gql`
  fragment PdfLink on PdfDocument {
    slug
  }
`;

/**
 * Internal + External Link fragments. A link field can hold either type, so
 * spread both where a link is queried:  link { ...InternalLink ...ExternalLink }
 */
export const LinkFragment = gql`
  ${PageLinkFragment}
  ${ArticleLinkFragment}
  ${PdfLinkFragment}

  fragment InternalLink on InternalLink {
    internalTitle
    anchor
    page {
      ...PageLink
      ...ArticleLink
      ...PdfLink
    }
  }

  fragment ExternalLink on ExternalLink {
    internalTitle
    url
    openInNewTab
  }
`;

export const ModalIdFragment = gql`
  fragment Modal on Modal {
    internalTitle
    sys {
      id
    }
  }
`;

export const ButtonFragment = gql`
  ${LinkFragment}
  ${ModalIdFragment}

  fragment Button on Button {
    internalTitle
    title
    link {
      ...InternalLink
      ...ExternalLink
      ...Modal
    }
    buttonStyle
    rightIcon
    sys {
      id
    }
    __typename
  }
`;

export const ImageFragment = gql`
  fragment Image on Image {
    internalTitle
    image {
      url
      width
      height
    }
    mobileImage {
      url
      width
      height
    }
    altText
    nativeImageSize
    sys {
      id
    }
    __typename
  }
`;
