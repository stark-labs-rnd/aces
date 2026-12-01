import type { ComponentType, ReactNode } from "react";

import acesConfig from "@aces/config";

import type { CfRegistryProps } from "../../../cf/registry/types";
import { optimizationEnabled } from "./config";
import { NestedOptimization } from "./nested";
import { fetchNestedForEntry, nestedOptimizationEnabled } from "./nested-data";
import { RequestOptimizedEntry } from "./server";

type Registry = Record<string, ComponentType<CfRegistryProps>>;
type Raw = { raw?: ComponentType<CfRegistryProps> };

/** Contentful content type id -> component key (aces.config.ts components). */
const keyByContentType = new Map(
  Object.entries(acesConfig.components).map(([key, c]) => [c.contentType, key]),
);

/** Nested Buttons / Hyperlinks inside the rendered entry resolve to their variants. */
const WithNested = async ({ id, lang, children }: { id: string; lang: string; children: ReactNode }) => {
  if (!nestedOptimizationEnabled) return <>{children}</>;
  const data = await fetchNestedForEntry(id, { preview: false, lang });
  return <NestedOptimization data={data}>{children}</NestedOptimization>;
};

/**
 * Live site. `block`: resolve the block itself to the visitor's variant on
 * the server, then render the variant's component (variants may use another
 * content type) by entry ID. Either way, nested optimized entries inside it
 * resolve too. All of it happens before the first HTML is sent.
 */
export const optimizedServer = (
  Component: ComponentType<CfRegistryProps>,
  registry: () => Registry,
  block = true,
) => {
  const Optimized = (props: CfRegistryProps) => {
    // Draft Mode renders client components under the preview root instead.
    if (!optimizationEnabled || props.preview) return <Component {...props} />;
    if (!block) {
      return (
        <WithNested id={props.id} lang={props.lang}>
          <Component {...props} />
        </WithNested>
      );
    }

    return (
      <RequestOptimizedEntry entryId={props.id} entryQuery={{ locale: props.lang }}>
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
      </RequestOptimizedEntry>
    );
  };
  return Object.assign(Optimized, { raw: Component }) as ComponentType<CfRegistryProps>;
};
