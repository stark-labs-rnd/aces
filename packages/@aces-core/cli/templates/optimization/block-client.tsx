"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { OptimizedEntry, useCanOptimizeState } from "@contentful/optimization-nextjs/client";

import { cfClientComponents } from "../../../cf/registry/client";
import { optimizationEnabled } from "./config";
import { componentKeyOf, toBaselineEntry } from "./entry";
import { useOptimizationPreview } from "./preview-root";

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface OptimizedBlockClientProps {
  /** The component's GraphQL data (after useContentfulLiveUpdates), including `ntExperiencesCollection`. */
  data: any;
  id: string;
  lang: string;
  preview?: boolean;
  /** The component as rendered for the baseline. */
  children: ReactNode;
}

/** Longest a block stays hidden in Draft Mode waiting for selections. */
const READY_TIMEOUT_MS = 3000;

/** Draft Mode: hide the block (space kept) until the SDK has selections, so the baseline never flashes. */
const useReady = (enabled: boolean) => {
  const canOptimize = useCanOptimizeState();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => setTimedOut(true), READY_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [enabled]);
  return !enabled || timedOut || Boolean(canOptimize);
};

/**
 * Client components (Draft Mode / Live Preview, and client-rendered entries).
 * Same as OptimizedBlock: the component's own data carries its experiences;
 * the preview panel switches variants live and Live Preview edits the
 * rendered entry. Added by `aces component add-optimization`.
 */
export const OptimizedBlockClient = (props: OptimizedBlockClientProps) =>
  // Without the Optimization root (switched off / not configured) there is nothing to resolve.
  optimizationEnabled ? <Resolve {...props} /> : <>{props.children}</>;

const Resolve = ({ data, id, lang, preview, children }: OptimizedBlockClientProps) => {
  const inPreview = useOptimizationPreview();
  const baseline = useMemo(() => toBaselineEntry(data, id), [data, id]);
  const ready = useReady(inPreview && Boolean(baseline));
  if (!baseline) return <>{children}</>;
  if (!ready) {
    return (
      <div style={{ visibility: "hidden" }} aria-hidden>
        {children}
      </div>
    );
  }

  return (
    <OptimizedEntry baselineEntry={baseline}>
      {(entry: any, { resolvedData }: any) => {
        if (resolvedData?.isEmptyVariant || !entry) return null;
        if (entry.sys.id === id) return children;
        const key = componentKeyOf(entry);
        const Variant = key ? cfClientComponents()[key] : undefined;
        return Variant ? <Variant id={entry.sys.id} lang={lang} preview={Boolean(preview)} /> : children;
      }}
    </OptimizedEntry>
  );
};
