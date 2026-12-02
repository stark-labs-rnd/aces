import { fetchDynamicTag } from "../../../cf/lib/cf-rich-text-render/services";
import { optimizationEnabled } from "./config";
import { toMergeTagEntry } from "./entry";
import { RequestOptimizedEntry } from "./server";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * A Dynamic Tag in rich text (server, live site). The SDK resolves the value
 * from this request's visitor profile (location, traits…), so the first HTML
 * already has it; the tag's fallback text when the profile has no value.
 */
export const DynamicTag = async ({ id, preview, lang }: { id: string; preview?: boolean; lang?: string }) => {
  const tag = await fetchDynamicTag(id, preview, lang);
  if (!tag) return null;
  const fallback = tag.ntFallback ?? "";
  if (!optimizationEnabled || preview) return <span data-slot="dynamic-tag">{fallback}</span>;

  const entry = toMergeTagEntry(id, tag);
  return (
    <RequestOptimizedEntry baselineEntry={entry} as="span">
      {(_resolved: any, { getMergeTagValue }: any) => (
        <span data-slot="dynamic-tag">{getMergeTagValue(entry) ?? fallback}</span>
      )}
    </RequestOptimizedEntry>
  );
};
