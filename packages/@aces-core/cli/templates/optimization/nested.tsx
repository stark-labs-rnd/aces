"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useEntryResolver } from "@contentful/optimization-nextjs/client";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Baselines (with nt_experiences) and prefetched variant data, by entry id. */
export interface NestedOptimizationData {
  baselines: Record<string, unknown>;
  variants: Record<string, unknown>;
}

interface Resolver {
  /** Variant id for a baseline id; null = empty variant; undefined = not optimized. */
  resolve: (id: string) => string | null | undefined;
  variants: Record<string, unknown>;
}

const NestedContext = createContext<Resolver | null>(null);

const Provider = ({ data, children }: { data: NestedOptimizationData; children: ReactNode }) => {
  const parent = useContext(NestedContext);
  // Selections come from the server handoff during SSR (preserve-server), so
  // the first HTML already shows the variant; the preview panel updates them live.
  const { resolveEntryData } = useEntryResolver();
  const value: Resolver = {
    resolve: (id) => {
      const baseline = data.baselines[id];
      if (!baseline) return parent?.resolve(id);
      const resolved = resolveEntryData(baseline as any) as any;
      if (resolved?.isEmptyVariant) return null;
      return resolved?.entry?.sys?.id ?? id;
    },
    variants: { ...parent?.variants, ...data.variants },
  };
  return <NestedContext.Provider value={value}>{children}</NestedContext.Provider>;
};

/** Provides nested (Button, Hyperlink) variants to everything inside. */
export const NestedOptimization = ({ data, children }: { data?: NestedOptimizationData | null; children: ReactNode }) =>
  data && Object.keys(data.baselines).length ? <Provider data={data}>{children}</Provider> : <>{children}</>;

/** The visitor's variant of a nested entry: the variant's data, null (empty variant) or the item itself. */
export const useOptimizedNested = <T,>(id: string | undefined, item: T): T | null => {
  const ctx = useContext(NestedContext);
  if (!ctx || !id) return item;
  const variantId = ctx.resolve(id);
  if (variantId === undefined || variantId === id) return item;
  if (variantId === null) return null;
  return (ctx.variants[variantId] as T | undefined) ?? item;
};

/** useOptimizedNested for a list (items carry sys.id); empty variants are dropped. */
export const useOptimizedNestedList = <T,>(items: T[] | undefined | null): T[] => {
  const ctx = useContext(NestedContext);
  if (!items) return [];
  if (!ctx) return items;
  return items.flatMap((item) => {
    const id = (item as { sys?: { id?: string } } | null)?.sys?.id;
    if (!id) return [item];
    const variantId = ctx.resolve(id);
    if (variantId === undefined || variantId === id) return [item];
    if (variantId === null) return [];
    return [(ctx.variants[variantId] as T | undefined) ?? item];
  });
};
