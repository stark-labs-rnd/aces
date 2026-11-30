// The GraphQL client lives in @aces-core/contentful; re-exported here so
// template code keeps importing from "@aces/contentful".
export {
  cfClient,
  cfPreviewClient,
  ContentfulGraphQLError,
  gql,
  type QueryOptions,
  type QueryResult,
} from "@aces-core/contentful";
