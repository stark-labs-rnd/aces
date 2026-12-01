"use client";

import type { ReactNode } from "react";

/** Baselines (with nt_experiences) and prefetched variant data, by entry id. */
export interface NestedOptimizationData {
  baselines: Record<string, unknown>;
  variants: Record<string, unknown>;
}

/** Not installed: renders its children. */
export const NestedOptimization = ({ children }: { children: ReactNode; data?: NestedOptimizationData | null }) => (
  <>{children}</>
);

/** Not installed: the entry as given. */
export const useOptimizedNested = <T,>(_id: string | undefined, item: T): T | null => item;

/** Not installed: the items as given. */
export const useOptimizedNestedList = <T,>(items: T[] | undefined | null): T[] => items ?? [];
