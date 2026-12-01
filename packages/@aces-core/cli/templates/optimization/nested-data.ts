import acesConfig from "@aces/config";

import { optimizationEnabled } from "./config";
import { deliveryClient, previewClient } from "./contentful";
import type { NestedOptimizationData } from "./nested";
import { nestedFetchers } from "./nested-fetchers";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Content type id -> component key, for optimized nested components. */
const nestedTypes = new Map(
  Object.entries(acesConfig.components)
    .filter(([, c]) => c.nested && c.optimization)
    .map(([key, c]) => [c.contentType, key]),
);

export const nestedOptimizationEnabled = optimizationEnabled && nestedTypes.size > 0;

interface Options {
  preview: boolean;
  lang: string;
}

/** Plain, serializable copy of a baseline: sys + its experiences (variants as links). */
const minimal = (entry: any) => ({
  sys: entry.sys,
  metadata: entry.metadata ?? { tags: [] },
  fields: {
    nt_experiences: (entry.fields.nt_experiences ?? []).filter(Boolean).map((x: any) => ({
      sys: x.sys,
      metadata: x.metadata ?? { tags: [] },
      fields: {
        ...x.fields,
        nt_audience: x.fields?.nt_audience?.sys ? { sys: x.fields.nt_audience.sys } : x.fields?.nt_audience,
        nt_variants: (x.fields?.nt_variants ?? []).filter(Boolean).map((v: any) => ({ sys: v.sys, metadata: v.metadata ?? { tags: [] }, fields: {} })),
      },
    })),
  },
});

/**
 * Walk CDA entries (include-resolved) for optimized nested entries (Buttons,
 * Hyperlinks) that have experiences; keep their baselines and prefetch the
 * GraphQL data of every variant.
 */
export const collectNested = async (roots: unknown[], { preview, lang }: Options): Promise<NestedOptimizationData | null> => {
  const baselines: Record<string, unknown> = {};
  const variantKeys = new Map<string, string>();
  const seen = new Set<string>();

  const walk = (node: any): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.sys?.type === "Entry" && node.sys.id) {
      if (seen.has(node.sys.id)) return;
      seen.add(node.sys.id);
      const key = nestedTypes.get(node.sys.contentType?.sys?.id);
      const experiences = node.fields?.nt_experiences;
      if (key && Array.isArray(experiences) && experiences.length) {
        baselines[node.sys.id] = minimal(node);
        for (const x of experiences) {
          for (const v of x?.fields?.nt_variants ?? []) {
            if (v?.sys?.id) variantKeys.set(v.sys.id, nestedTypes.get(v.sys.contentType?.sys?.id) ?? key);
          }
        }
      }
      for (const [field, value] of Object.entries(node.fields ?? {})) if (field !== "nt_experiences") walk(value);
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(roots);
  if (!Object.keys(baselines).length) return null;

  const variants: Record<string, unknown> = {};
  await Promise.all(
    [...variantKeys].map(async ([id, key]) => {
      try {
        const data = await nestedFetchers[key]?.(id, preview, lang);
        if (data) variants[id] = data;
      } catch {
        // A missing variant falls back to the baseline.
      }
    }),
  );
  return { baselines, variants };
};

const client = (preview: boolean) => (preview ? previewClient : deliveryClient);

/** Nested optimization data for one entry (a page body block) and everything inside it. */
export const fetchNestedForEntry = async (id: string, opts: Options) => {
  if (!nestedOptimizationEnabled || !id) return null;
  try {
    const entry = await client(opts.preview).getEntry(id, { include: 10, locale: opts.lang });
    return await collectNested([entry], opts);
  } catch {
    return null;
  }
};

/** Nested optimization data for the Apps entry (header / footer navigation). */
export const fetchNestedForApps = async (appId: string, opts: Options) => {
  if (!nestedOptimizationEnabled) return null;
  try {
    const res = await client(opts.preview).getEntries({
      content_type: "apps",
      "fields.appId": appId,
      include: 10,
      limit: 1,
      locale: opts.lang,
    } as any);
    return await collectNested(res.items, opts);
  } catch {
    return null;
  }
};
