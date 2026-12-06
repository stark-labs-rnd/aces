import type { ReactNode } from "react";

/**
 * Contentful Optimization root. This is the "not installed" version: it
 * renders its children. `aces optimization add` replaces this folder with the
 * real implementation (see AGENTS.md → Optimization).
 */
export const OptimizationRoot = ({ children }: { children: ReactNode; preview: boolean; lang?: string }) => (
  <>{children}</>
);
