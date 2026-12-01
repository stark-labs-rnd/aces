import { createClient } from "contentful";

/**
 * contentful.js (CDA) clients the Optimization SDK uses to read entries and
 * their nt_experiences. The site itself keeps using GraphQL; these only
 * resolve which entry (baseline or variant) a block shows.
 */
const space = process.env.NEXT_PUBLIC_CF_SPACE || "missing-space";
const environment = process.env.NEXT_PUBLIC_CF_ENVIRONMENT || "master";
// contentful.js throws on an empty token at import; a placeholder keeps builds
// without credentials working (requests then fail and baselines render).
const token = (value?: string) => value || "missing-token";

export const deliveryClient = createClient({
  space,
  environment,
  accessToken: token(process.env.NEXT_PUBLIC_CF_ACCESS_TOKEN),
});

export const previewClient = createClient({
  space,
  environment,
  accessToken: token(process.env.NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN),
  host: "preview.contentful.com",
});
