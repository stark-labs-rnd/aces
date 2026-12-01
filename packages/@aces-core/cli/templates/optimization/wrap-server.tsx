import type { ComponentType } from "react";

import acesConfig from "@aces/config";

import type { CfRegistryProps } from "../../../cf/registry/types";
import { optimizationEnabled } from "./config";
import { RequestOptimizedEntry } from "./server";

type Registry = Record<string, ComponentType<CfRegistryProps>>;
type Raw = { raw?: ComponentType<CfRegistryProps> };

/** Contentful content type id -> component key (aces.config.ts components). */
const keyByContentType = new Map(
  Object.entries(acesConfig.components).map(([key, c]) => [c.contentType, key]),
);

/**
 * Live site: resolve the block's entry to the visitor's variant on the
 * server, then render the variant's component (variants may use another
 * content type) by entry ID, the same way the block renders normally.
 */
export const optimizedServer = (Component: ComponentType<CfRegistryProps>, registry: () => Registry) => {
  const Optimized = (props: CfRegistryProps) => {
    // Draft Mode renders client components under the preview root instead.
    if (!optimizationEnabled || props.preview) return <Component {...props} />;

    return (
      <RequestOptimizedEntry entryId={props.id} entryQuery={{ locale: props.lang }}>
        {(entry, { resolvedData }) => {
          if (resolvedData?.isEmptyVariant || !entry) return null;
          const key = keyByContentType.get(entry.sys.contentType?.sys.id ?? "");
          const target = key ? registry()[key] : undefined;
          const Variant = (target as Raw | undefined)?.raw ?? target ?? Component;
          return <Variant {...props} id={entry.sys.id} />;
        }}
      </RequestOptimizedEntry>
    );
  };
  return Object.assign(Optimized, { raw: Component }) as ComponentType<CfRegistryProps>;
};
