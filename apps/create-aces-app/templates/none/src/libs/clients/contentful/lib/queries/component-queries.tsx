import acesConfig from "@aces/config";
import { gql } from "../client";

// Page types (aces.config.ts pageTypes, added with `aces page add`) are what
// an Internal Link points at: fetch their slug through one fragment on Entry.
// No page types yet: Internal Link has no target (its page field is off).
const pageTypeNames = Object.values(acesConfig.pageTypes).map(
  (pt) => pt.contentType.charAt(0).toUpperCase() + pt.contentType.slice(1),
);
const PageTypeLinkFragment = pageTypeNames.length
  ? `fragment PageTypeLink on Entry { ${pageTypeNames.map((t) => `... on ${t} { slug }`).join(" ")} }`
  : "";

/**
 * Internal + External Link fragments. A link field can hold either type, so
 * spread both where a link is queried:  link { ...InternalLink ...ExternalLink }
 */
export const LinkFragment = gql`
  ${PageTypeLinkFragment}

  fragment InternalLink on InternalLink {
    internalTitle
    anchor
    query
    ${pageTypeNames.length ? "page { __typename ...PageTypeLink }" : ""}
  }

  fragment ExternalLink on ExternalLink {
    internalTitle
    url
    openInNewTab
    query
  }
`;

/**
 * Nested entries (Button, Hyperlink) use two fragments: `<Type>Fields` holds
 * the fields, `<Type>` is what queries spread (Optimization adds the
 * entry's experiences to `<Type>`).
 */
export const ButtonFragment = gql`
  ${LinkFragment}

  fragment Button on Button {
    ...ButtonFields
  }

  fragment ButtonFields on Button {
    internalTitle
    title
    link {
      ...InternalLink
      ...ExternalLink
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
