import { fetchDynamicTag } from "@aces/cf/lib/cf-rich-text-render/services";

/**
 * A Dynamic Tag in rich text (server). Optimization not installed: the tag's
 * fallback text. `aces optimization add` replaces this file with one that
 * resolves the value from the visitor's profile.
 */
export const DynamicTag = async ({ id, preview, lang }: { id: string; preview?: boolean; lang?: string }) => {
  const tag = await fetchDynamicTag(id, preview, lang);
  return tag ? <span data-slot="dynamic-tag">{tag.ntFallback ?? ""}</span> : null;
};
