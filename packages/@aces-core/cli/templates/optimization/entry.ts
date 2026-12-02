import acesConfig from "@aces/config";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * App-owned entries: a component's GraphQL data (with
 * `ntExperiencesCollection`, see fragments.ts) in the contentful.js entry
 * shape the Optimization SDK resolves (`baselineEntry`). Only the fields the
 * SDK reads are mapped; the component keeps rendering its own GraphQL data.
 */

/** GraphQL __typename -> Contentful content type id. */
const contentTypeByTypename = new Map(
  Object.entries(acesConfig.components).map(([key, c]) => [key, c.contentType]),
);
const contentTypeOf = (typename?: string) =>
  (typename && contentTypeByTypename.get(typename)) ??
  (typename ? typename.charAt(0).toLowerCase() + typename.slice(1) : "unknown");

const entry = (id: string, contentType: string, fields: Record<string, unknown> = {}) => ({
  sys: {
    id,
    type: "Entry",
    contentType: { sys: { id: contentType, type: "Link", linkType: "ContentType" } },
  },
  metadata: { tags: [] },
  fields,
});

/** The entry's experiences, if it has any. */
export const experiencesOf = (data: any): any[] =>
  (data?.ntExperiencesCollection?.items ?? []).filter(Boolean);

/** True when the data carries experiences (only then is there anything to resolve). */
export const isOptimized = (data: any) => experiencesOf(data).length > 0;

/**
 * GraphQL data -> SDK baseline entry. `id` / `typename` default to the data's
 * own `sys.id` / `__typename`. Returns null when the entry has no experiences.
 */
export const toBaselineEntry = (data: any, id?: string, typename?: string): any => {
  const experiences = experiencesOf(data);
  const entryId = id ?? data?.sys?.id;
  if (!experiences.length || !entryId) return null;
  return entry(entryId, contentTypeOf(typename ?? data?.__typename), {
    nt_experiences: experiences.map((x) =>
      entry(x.sys.id, "nt_experience", {
        nt_name: x.ntName ?? "",
        nt_type: x.ntType,
        nt_config: x.ntConfig ?? null,
        nt_experience_id: x.ntExperienceId ?? x.sys.id,
        nt_audience: x.ntAudience?.sys?.id
          ? entry(x.ntAudience.sys.id, "nt_audience", {
              nt_audience_id: x.ntAudience.ntAudienceId ?? x.ntAudience.sys.id,
              nt_name: x.ntAudience.ntName ?? undefined,
            })
          : null,
        nt_variants: (x.ntVariantsCollection?.items ?? [])
          .filter((v: any) => v?.sys?.id)
          .map((v: any) => entry(v.sys.id, contentTypeOf(v.__typename))),
      }),
    ),
  });
};

/** GraphQL data of a variant, when the query selected it inline (nested components). */
export const variantData = (data: any, variantId: string): any =>
  experiencesOf(data)
    .flatMap((x) => x.ntVariantsCollection?.items ?? [])
    .find((v: any) => v?.sys?.id === variantId);

/** Component key (aces.config.ts) for a resolved entry's content type. */
export const componentKeyOf = (resolved: any): string | undefined => {
  const contentType = resolved?.sys?.contentType?.sys?.id;
  return Object.entries(acesConfig.components).find(([, c]) => c.contentType === contentType)?.[0];
};

/** A Dynamic Tag's GraphQL data -> the nt_mergetag entry the SDK resolves. */
export const toMergeTagEntry = (
  id: string,
  tag: { ntName?: string | null; ntMergetagId: string; ntFallback?: string | null },
): any =>
  entry(id, "nt_mergetag", {
    nt_name: tag.ntName ?? "",
    nt_mergetag_id: tag.ntMergetagId,
    ...(tag.ntFallback ? { nt_fallback: tag.ntFallback } : {}),
  });
