"use client";

import type { ComponentType } from "react";

import acesConfig from "@aces/config";

import type { CfRegistryProps } from "../../../cf/registry/types";
import { previewOptimization } from "./client";
import { useOptimizationPreview } from "./preview-root";

type Registry = Record<string, ComponentType<CfRegistryProps>>;
type Raw = { raw?: ComponentType<CfRegistryProps> };

const keyByContentType = new Map(
  Object.entries(acesConfig.components).map(([key, c]) => [c.contentType, key]),
);

/**
 * Draft Mode: resolve the block against the preview panel's selection and
 * render the variant's client component (Live Preview keeps working on it).
 */
export const optimizedClient = (Component: ComponentType<CfRegistryProps>, registry: () => Registry) => {
  const Optimized = (props: CfRegistryProps) => {
    const inPreviewRoot = useOptimizationPreview();
    if (!inPreviewRoot) return <Component {...props} />;

    return (
      <previewOptimization.OptimizedEntry entryId={props.id} entryQuery={{ locale: props.lang }}>
        {(entry, { resolvedData }) => {
          if (resolvedData?.isEmptyVariant || !entry) return null;
          const key = keyByContentType.get(entry.sys.contentType?.sys.id ?? "");
          const target = key ? registry()[key] : undefined;
          const Variant = (target as Raw | undefined)?.raw ?? target ?? Component;
          return <Variant {...props} id={entry.sys.id} />;
        }}
      </previewOptimization.OptimizedEntry>
    );
  };
  return Object.assign(Optimized, { raw: Component }) as ComponentType<CfRegistryProps>;
};
