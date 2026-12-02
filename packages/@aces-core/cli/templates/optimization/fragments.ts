// From the package, not @aces/contentful: the shared fragments (Button,
// Hyperlink) import this file, so going through the barrel would be circular.
import { gql } from "@aces-core/contentful";

/**
 * The experiences attached to an optimized entry (its `nt_experiences` field).
 * Optimized components spread it in their own query:
 *
 *   ntExperiencesCollection(limit: 5) { items { ...NtExperience } }
 *
 * Variants are returned as `__typename` + `sys.id`: the component for the
 * variant's type fetches its own data by ID. Nested components (Button,
 * Hyperlink) also select the variants' fields inline, so they swap without a
 * request. Up to 3 variants per experience: Contentful limits GraphQL query
 * complexity, and navigation queries multiply items × experiences × variants.
 * The CLI uses the same limit for nested variants (it must match).
 */
export const NtExperienceFragment = gql`
  fragment NtExperience on NtExperience {
    sys {
      id
    }
    ntName
    ntType
    ntConfig
    ntExperienceId
    ntAudience {
      sys {
        id
      }
      ntAudienceId
      ntName
    }
    ntVariantsCollection(limit: 3) {
      items {
        __typename
        ... on Entry {
          sys {
            id
          }
        }
      }
    }
  }
`;
