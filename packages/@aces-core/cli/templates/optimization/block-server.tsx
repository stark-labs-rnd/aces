import type { ReactNode } from "react";

import { cfServerComponents } from "../../../cf/registry/server";
import { optimizationEnabled } from "./config";
import { componentKeyOf, toBaselineEntry } from "./entry";
import { RequestOptimizedEntry } from "./server";

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface OptimizedBlockProps {
  /** The component's GraphQL data, including `ntExperiencesCollection`. */
  data: any;
  id: string;
  lang: string;
  preview?: boolean;
  /** The component as rendered for the baseline. */
  children: ReactNode;
}

/**
 * Live site (server component). Wraps an optimized component's render: the
 * component fetched its entry and experiences itself (app-owned), the SDK
 * picks the visitor's variant during the server render (first HTML, no
 * flicker), and a variant renders through its own component by entry ID.
 * Added by `aces component add-optimization`; removed by `remove-optimization`.
 */
export const OptimizedBlock = ({ data, id, lang, preview, children }: OptimizedBlockProps) => {
  const baseline = optimizationEnabled && !preview ? toBaselineEntry(data, id) : null;
  if (!baseline) return <>{children}</>;

  return (
    <RequestOptimizedEntry baselineEntry={baseline}>
      {(entry: any, { resolvedData }: any) => {
        if (resolvedData?.isEmptyVariant || !entry) return null;
        if (entry.sys.id === id) return children;
        const key = componentKeyOf(entry);
        const Variant = key ? cfServerComponents()[key] : undefined;
        return Variant ? <Variant id={entry.sys.id} lang={lang} preview={false} /> : children;
      }}
    </RequestOptimizedEntry>
  );
};
