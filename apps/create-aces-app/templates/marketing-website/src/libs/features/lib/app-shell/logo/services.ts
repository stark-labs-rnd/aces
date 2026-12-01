import { gql } from "@aces/contentful";

import { ImageFragment } from "@aces/contentful";

export const LogoFragment = gql`
  ${ImageFragment}

  fragment Logo on Apps {
    fullColorLogo {
      ...Image
    }
    knockoutLogo {
      ...Image
    }
  }
`;

