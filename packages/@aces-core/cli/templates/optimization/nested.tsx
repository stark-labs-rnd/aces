"use client";

import { useEntryResolver } from "@contentful/optimization-nextjs/client";

import { optimizationEnabled } from "./config";
import { toBaselineEntry, variantData } from "./entry";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Nested Optimization (Button, Hyperlink: `nested: true` components). Their
 * GraphQL fragment carries `ntExperiencesCollection` with the variants' fields
 * inline (app-owned), so the variant swaps in during render with no request:
 * on the live site during the server render (selections come from the server
 * handoff, so the first HTML already shows it), in Draft Mode live with the
 * preview panel.
 */

type Resolve = (item: any) => any | null;

const useResolve = (): Resolve => {
  const { resolveEntryData } = useEntryResolver();
  return (item) => {
    const baseline = toBaselineEntry(item);
    if (!baseline) return item;
    const resolved = resolveEntryData(baseline) as any;
    if (resolved?.isEmptyVariant) return null;
    const variantId = resolved?.entry?.sys?.id;
    if (!variantId || variantId === baseline.sys.id) return item;
    return variantData(item, variantId) ?? item;
  };
};

const passThrough: Resolve = (item) => item;

/** Hooks can't be skipped conditionally, so pick the implementation once (module constant). */
const useResolver: () => Resolve = optimizationEnabled ? useResolve : () => passThrough;

/** The visitor's variant of a nested entry: the variant's data, null (empty variant) or the item itself. */
export const useOptimizedNested = <T,>(item: T): T | null => useResolver()(item);

/** useOptimizedNested for a list; empty variants are dropped. */
export const useOptimizedNestedList = <T,>(items: T[] | undefined | null): T[] => {
  const resolve = useResolver();
  return (items ?? []).flatMap((item) => {
    const resolved = resolve(item);
    return resolved ? [resolved as T] : [];
  });
};
