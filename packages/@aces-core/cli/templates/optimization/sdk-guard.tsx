"use client";

import { useLayoutEffect } from "react";

type Sdk = { destroy?: () => void };

/**
 * The browser SDK allows one instance per page and throws "ContentfulOptimization
 * is already initialized" if another root starts while an old instance is
 * still registered on `window` (a root remounted by HMR, error recovery or a
 * client re-render after hydration). Rendered as the root's first child: its
 * layout effect runs before the root's own, so it clears a leftover instance
 * and the remounted root starts cleanly. On a normal first load it does nothing.
 */
export const SingleSdkGuard = () => {
  useLayoutEffect(() => {
    const w = window as unknown as { contentfulOptimization?: Sdk };
    w.contentfulOptimization?.destroy?.();
  }, []);
  return null;
};
