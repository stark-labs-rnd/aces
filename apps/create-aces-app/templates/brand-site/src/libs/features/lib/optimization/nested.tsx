"use client";

/**
 * Nested Optimization hooks (Button, Hyperlink). Not installed: pass-through.
 * `aces optimization add` replaces this file with the implementation.
 */

/** Not installed: the entry as given. */
export const useOptimizedNested = <T,>(item: T): T | null => item;

/** Not installed: the items as given. */
export const useOptimizedNestedList = <T,>(items: T[] | undefined | null): T[] => items ?? [];
