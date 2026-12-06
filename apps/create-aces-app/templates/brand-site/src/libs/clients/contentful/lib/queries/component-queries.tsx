import acesConfig from "@aces/config";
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

// Page types added with `aces page add` (aces.config.ts pageTypes) are
// linkable too: fetch their slug through one fragment on Entry.
const BUILT_IN_PAGE_TYPES = new Set(["page", "article"]);
const customPageTypeNames = Object.values(acesConfig.pageTypes)
  .map((pt) => pt.contentType)
  .filter((id) => !BUILT_IN_PAGE_TYPES.has(id))
  .map((id) => id.charAt(0).toUpperCase() + id.slice(1));
const PageTypeLinkFragment = customPageTypeNames.length
  ? `fragment PageTypeLink on Entry { ${customPageTypeNames.map((t) => `... on ${t} { slug }`).join(" ")} }`
  : "";

/**
 * Internal + External Link fragments. A link field can hold either type, so
 * spread both where a link is queried:  link { ...InternalLink ...ExternalLink }
 */
export const LinkFragment = gql`
  ${PageLinkFragment}
  ${ArticleLinkFragment}
  ${PdfLinkFragment}
  ${PageTypeLinkFragment}

  fragment InternalLink on InternalLink {
    internalTitle
    anchor
    page {
      ...PageLink
      ...ArticleLink
      ...PdfLink
      ${customPageTypeNames.length ? "...PageTypeLink" : ""}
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

/**
 * Nested components (Button, Hyperlink) use two fragments: `<Type>Fields`
 * holds the fields, `<Type>` is what queries spread. Optimizing the
 * component adds its experiences to `<Type>`, with the variants'
 * `<Type>Fields` inline (`aces component add-optimization Button`).
 */
export const ButtonFragment = gql`
  ${LinkFragment}
  ${ModalIdFragment}

  fragment Button on Button {
    ...ButtonFields
  }

  fragment ButtonFields on Button {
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

export const HyperlinkFragment = gql`
  ${LinkFragment}

  fragment Hyperlink on Hyperlink {
    ...HyperlinkFields
  }

  fragment HyperlinkFields on Hyperlink {
    internalTitle
    title
    link {
      ...InternalLink
      ...ExternalLink
    }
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
    altText
    sys {
      id
    }
    __typename
  }
`;
