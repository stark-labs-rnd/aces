import { createClient } from "contentful";

/**
 * Preview API client for the Optimization preview panel (Draft Mode only),
 * which lists the space's audiences and experiences. Content itself, including
 * each optimized entry's experiences, comes from the site's GraphQL queries.
 */
// contentful.js throws on an empty token at import; a placeholder keeps builds
// without credentials working.
export const previewClient = createClient({
  space: process.env.NEXT_PUBLIC_CF_SPACE || "missing-space",
  environment: process.env.NEXT_PUBLIC_CF_ENVIRONMENT || "master",
  accessToken: process.env.NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN || "missing-token",
  host: "preview.contentful.com",
});
