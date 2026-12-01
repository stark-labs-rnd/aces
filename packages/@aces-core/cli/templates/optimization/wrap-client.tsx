"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";

import acesConfig from "@aces/config";

import type { CfRegistryProps } from "../../../cf/registry/types";
import { previewOptimization } from "./client";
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

/**
 * Draft Mode: resolve the block (and nested entries) against the preview
 * panel's selection; Live Preview keeps working on what is rendered.
 */
export const optimizedClient = (
  Component: ComponentType<CfRegistryProps>,
  registry: () => Registry,
  block = true,
) => {
  const Optimized = (props: CfRegistryProps) => {
    const inPreviewRoot = useOptimizationPreview();
    if (!inPreviewRoot) return <Component {...props} />;
    if (!block) {
      return (
        <WithNested id={props.id} lang={props.lang}>
          <Component {...props} />
        </WithNested>
      );
    }

    return (
      <previewOptimization.OptimizedEntry entryId={props.id} entryQuery={{ locale: props.lang }}>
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
  return Object.assign(Optimized, { raw: Component }) as ComponentType<CfRegistryProps>;
};
