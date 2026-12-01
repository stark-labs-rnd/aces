import { gql } from "@aces/contentful";


export const SocialsFragment = gql`
  fragment Socials on Apps {
    facebook
    xTwitter
    instagram
    linkedin
    youtube
  }
`;

