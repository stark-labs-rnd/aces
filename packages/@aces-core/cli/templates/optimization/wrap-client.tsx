"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";

import { useCanOptimizeState } from "@contentful/optimization-nextjs/client";

import acesConfig from "@aces/config";

import type { CfRegistryProps } from "../../../cf/registry/types";
import { previewOptimization } from "./client";
import { previewClient } from "./contentful";
import { NestedOptimization, type NestedOptimizationData } from "./nested";
import { fetchNestedForEntry, nestedOptimizationEnabled } from "./nested-data";
import { useOptimizationPreview } from "./preview-root";

type Registry = Record<string, ComponentType<CfRegistryProps>>;
type Raw = { raw?: ComponentType<CfRegistryProps> };

const keyByContentType = new Map(
  Object.entries(acesConfig.components).map(([key, c]) => [c.contentType, key]),
);

/** Draft Mode: nested variants for the rendered entry (Preview API). */
const WithNested = ({ id, lang, children }: { id: string; lang: string; children: ReactNode }) => {
  const [data, setData] = useState<NestedOptimizationData | null>(null);
  useEffect(() => {
    if (!nestedOptimizationEnabled) return;
    let live = true;
    void fetchNestedForEntry(id, { preview: true, lang }).then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [id, lang]);
  return <NestedOptimization data={data}>{children}</NestedOptimization>;
};

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * The baseline entry with its experiences, from the Preview API. In the
 * browser the SDK doesn't fetch entries itself (fetching is app-owned), so an
 * entryId alone would always resolve to the baseline.
 */
const usePreviewBaseline = (id: string, lang: string, enabled: boolean) => {
  const [entry, setEntry] = useState<any>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    previewClient
      .getEntry(id, { include: 10, locale: lang })
      .then((e) => live && setEntry(e))
      .catch((err) => console.error("Optimization preview fetch failed:", err));
    return () => {
      live = false;
    };
  }, [id, lang, enabled]);
  return entry;
};

/** Longest a block stays hidden waiting for selections (then it shows anyway). */
const READY_TIMEOUT_MS = 3000;

/**
 * Flicker-free preview: keep the block invisible (its space reserved) until
 * the baseline with experiences has loaded and the SDK has selections, so the
 * baseline never flashes before the variant.
 */
const useReady = (baseline: unknown) => {
  const canOptimize = useCanOptimizeState();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), READY_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);
  return timedOut || (Boolean(baseline) && Boolean(canOptimize));
};

const Hidden = ({ children }: { children: ReactNode }) => (
  <div style={{ visibility: "hidden" }} aria-hidden>
    {children}
  </div>
);

/**
 * Draft Mode: resolve the block (and nested entries) against the preview
 * panel's selection; Live Preview keeps working on what is rendered.
 */
export const optimizedClient = (
  Component: ComponentType<CfRegistryProps>,
  registry: () => Registry,
  block = true,
) => {
  const PreviewBlock = (props: CfRegistryProps) => {
    const baseline = usePreviewBaseline(props.id, props.lang, block);
    const ready = useReady(block ? baseline : true);
    if (!block) {
      return (
        <WithNested id={props.id} lang={props.lang}>
          <Component {...props} />
        </WithNested>
      );
    }
    if (!ready || !baseline) {
      // Timed out without a baseline: show the block as is.
      return ready ? <Component {...props} /> : <Hidden><Component {...props} /></Hidden>;
    }

    return (
      <previewOptimization.OptimizedEntry baselineEntry={baseline}>
        {(entry, { resolvedData }) => {
          if (resolvedData?.isEmptyVariant || !entry) return null;
          const key = keyByContentType.get(entry.sys.contentType?.sys.id ?? "");
          const target = key ? registry()[key] : undefined;
          const Variant = (target as Raw | undefined)?.raw ?? target ?? Component;
          return (
            <WithNested id={entry.sys.id} lang={props.lang}>
              <Variant {...props} id={entry.sys.id} />
            </WithNested>
          );
        }}
      </previewOptimization.OptimizedEntry>
    );
  };

  const Optimized = (props: CfRegistryProps) =>
    useOptimizationPreview() ? <PreviewBlock {...props} /> : <Component {...props} />;
  return Object.assign(Optimized, { raw: Component }) as ComponentType<CfRegistryProps>;
};
